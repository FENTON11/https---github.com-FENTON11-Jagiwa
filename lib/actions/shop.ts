"use server";

import { MongoServerError, ObjectId } from "mongodb";
import { revalidateTag } from "next/cache";
import { z } from "zod";
import { getShopAccess } from "@/lib/shop/access";
import {
  ensureShopIndexes,
  getShopAnalyticsCacheTag,
  getShopAnalyticsData,
  productsCollection,
  restocksCollection,
  salesCollection,
  toProductDto,
  toRestockDto,
  toSaleDto,
} from "@/lib/shop/repository";
import type {
  ProductDocument,
  ProductDto,
  ShopRestockDto,
  ShopRestockDocument,
  ShopAnalyticsData,
  SaleItem,
  SaleDocument,
  SaleDto,
} from "@/lib/shop/types";

const productSchema = z.object({
  name: z.string().trim().min(2).max(100),
  category: z.string().trim().min(1).max(50),
  purchasePrice: z.number().int().min(0).refine(Number.isSafeInteger),
  sellingPrice: z.number().int().min(1).refine(Number.isSafeInteger),
  stock: z.number().int().min(0).max(1_000_000),
});

const stockSchema = z.object({
  productId: z.string().refine(ObjectId.isValid),
  stock: z.number().int().min(0).max(1_000_000),
});

const restockSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().refine(ObjectId.isValid),
        quantity: z.number().int().min(1).max(1_000_000),
        purchasePrice: z.number().int().min(0).refine(Number.isSafeInteger),
        sellingPrice: z.number().int().min(1).refine(Number.isSafeInteger),
      }),
    )
    .min(1)
    .max(100),
});

const analyticsPeriodSchema = z.enum(["day", "week", "month", "year"]);

const saleSchema = z.object({
  paymentMethod: z.enum(["Cash", "Mobile money", "Card"]),
  amountTendered: z
    .number()
    .int()
    .min(0)
    .refine(Number.isSafeInteger)
    .optional(),
  items: z
    .array(
      z.object({
        productId: z.string().refine(ObjectId.isValid),
        quantity: z.number().int().min(1).max(1_000_000),
      }),
    )
    .min(1)
    .max(100),
});

export type ShopActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: string };

export async function getShopAnalyticsAction(
  period: unknown,
  requestedOrganizationId?: string,
): Promise<ShopActionResult<ShopAnalyticsData>> {
  const parsed = analyticsPeriodSchema.safeParse(period);
  if (!parsed.success) {
    return { success: false, error: "Choose a valid analytics period." };
  }
  const access = await getShopAccess(requestedOrganizationId);
  if (!access) {
    return { success: false, error: "You cannot view this shop's analytics." };
  }
  const data = await getShopAnalyticsData(
    access.organizationId,
    access.organizationName,
    parsed.data,
  );
  return { success: true, data };
}

export async function createProductAction(
  input: unknown,
  requestedOrganizationId?: string,
): Promise<ShopActionResult<ProductDto>> {
  const parsed = productSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "Enter valid product details." };
  }

  const access = await getShopAccess(requestedOrganizationId);
  if (!access) {
    return { success: false, error: "You cannot manage this shop." };
  }

  await ensureShopIndexes();
  const now = new Date();
  const skuPrefix =
    parsed.data.name
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toUpperCase()
      .replace(/[^A-Z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 18)
      .replace(/-$/g, "") || "PRODUCT";
  const product: ProductDocument = {
    _id: new ObjectId(),
    organizationId: access.organizationId,
    ...parsed.data,
    catalogProductId: "",
    sku: `${skuPrefix}-${crypto.randomUUID().slice(0, 6).toUpperCase()}`,
    createdAt: now,
    updatedAt: now,
  };
  product.catalogProductId = product._id.toHexString();

  try {
    await productsCollection.insertOne(product);
  } catch (error) {
    if (error instanceof MongoServerError && error.code === 11000) {
      return {
        success: false,
        error: "A unique product code could not be generated. Try again.",
      };
    }
    throw error;
  }

  revalidateTag(getShopAnalyticsCacheTag(access.organizationId), {
    expire: 0,
  });
  return { success: true, data: toProductDto(product) };
}

export async function createRestockAction(
  input: unknown,
  requestedOrganizationId?: string,
): Promise<
  ShopActionResult<{ restock: ShopRestockDto; products: ProductDto[] }>
> {
  const parsed = restockSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "Enter valid products, quantities, and prices." };
  }

  const access = await getShopAccess(requestedOrganizationId);
  if (!access) {
    return { success: false, error: "You cannot restock this shop." };
  }

  await ensureShopIndexes();
  const rootIds = parsed.data.items.map((item) => new ObjectId(item.productId));
  const roots = await productsCollection
    .find({ _id: { $in: rootIds }, organizationId: access.organizationId })
    .toArray();
  const rootsById = new Map(
    roots.map((product) => [
      (product.catalogProductId ?? product._id.toHexString()),
      product,
    ]),
  );
  const uniqueProductIds = new Set(
    parsed.data.items.map((item) => item.productId),
  );
  if (rootsById.size !== uniqueProductIds.size) {
    return { success: false, error: "One or more catalog products could not be found." };
  }

  const restockId = new ObjectId();
  const createdAt = new Date();
  const lotProducts: ProductDocument[] = [];
  const restockItems: ShopRestockDocument["items"] = [];
  for (const item of parsed.data.items) {
    const root = rootsById.get(item.productId);
    if (!root) {
      return { success: false, error: "One or more catalog products could not be found." };
    }
    const totalCost = item.purchasePrice * item.quantity;
    if (!Number.isSafeInteger(totalCost)) {
      return { success: false, error: "The restock cost is too large." };
    }
    const productId = new ObjectId();
    const skuPrefix = root.sku.replace(/-[A-Z0-9]{6}$/, "").slice(0, 18);
    const sku = `${skuPrefix}-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;
    const lot: ProductDocument = {
      _id: productId,
      organizationId: access.organizationId,
      name: root.name,
      category: root.category,
      sku,
      purchasePrice: item.purchasePrice,
      sellingPrice: item.sellingPrice,
      stock: item.quantity,
      catalogProductId: root.catalogProductId ?? root._id.toHexString(),
      restockId: restockId.toHexString(),
      createdAt,
      updatedAt: createdAt,
    };
    lotProducts.push(lot);
    restockItems.push({
      productId: productId.toHexString(),
      name: lot.name,
      sku: lot.sku,
      quantity: item.quantity,
      purchasePrice: item.purchasePrice,
      sellingPrice: item.sellingPrice,
      totalCost,
    });
  }

  const totalCost = restockItems.reduce((sum, item) => sum + item.totalCost, 0);
  if (!Number.isSafeInteger(totalCost)) {
    return { success: false, error: "The restock total is too large." };
  }
  const restock: ShopRestockDocument = {
    _id: restockId,
    organizationId: access.organizationId,
    attendantId: access.attendant.id,
    attendantName: access.attendant.name,
    attendantEmail: access.attendant.email,
    items: restockItems,
    totalCost,
    createdAt,
  };

  try {
    await productsCollection.insertMany(lotProducts, { ordered: true });
    await restocksCollection.insertOne(restock);
  } catch (error) {
    await productsCollection.deleteMany({
      _id: { $in: lotProducts.map((product) => product._id) },
      organizationId: access.organizationId,
    });
    throw error;
  }
  revalidateTag(getShopAnalyticsCacheTag(access.organizationId), {
    expire: 0,
  });
  return {
    success: true,
    data: {
      restock: toRestockDto(restock),
      products: lotProducts.map(toProductDto),
    },
  };
}

export async function updateProductStockAction(
  productId: string,
  stock: number,
  requestedOrganizationId?: string,
): Promise<ShopActionResult<ProductDto>> {
  const parsed = stockSchema.safeParse({ productId, stock });
  if (!parsed.success) {
    return { success: false, error: "Enter a valid stock quantity." };
  }

  const access = await getShopAccess(requestedOrganizationId);
  if (!access) {
    return { success: false, error: "You cannot update this shop's stock." };
  }

  await ensureShopIndexes();
  const id = new ObjectId(parsed.data.productId);
  const update = await productsCollection.updateOne(
    { _id: id, organizationId: access.organizationId },
    { $set: { stock: parsed.data.stock, updatedAt: new Date() } },
  );
  if (update.matchedCount !== 1) {
    return { success: false, error: "This product could not be found." };
  }

  const product = await productsCollection.findOne({
    _id: id,
    organizationId: access.organizationId,
  });
  if (!product) {
    throw new Error("The updated product could not be loaded.");
  }
  revalidateTag(getShopAnalyticsCacheTag(access.organizationId), {
    expire: 0,
  });
  return { success: true, data: toProductDto(product) };
}

export async function createSaleAction(
  input: unknown,
  requestedOrganizationId?: string,
): Promise<ShopActionResult<SaleDto>> {
  const parsed = saleSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "Add at least one valid product to the sale." };
  }

  const access = await getShopAccess(requestedOrganizationId);
  if (!access) {
    return { success: false, error: "You cannot make sales for this shop." };
  }

  await ensureShopIndexes();
  const quantities = new Map<string, number>();
  for (const item of parsed.data.items) {
    const productId = new ObjectId(item.productId).toHexString();
    const quantity = (quantities.get(productId) ?? 0) + item.quantity;
    if (quantity > 1_000_000) {
      return { success: false, error: "The requested quantity is too large." };
    }
    quantities.set(productId, quantity);
  }

  const objectIds = [...quantities.keys()].map((id) => new ObjectId(id));
  const products = await productsCollection
    .find({
      _id: { $in: objectIds },
      organizationId: access.organizationId,
    })
    .toArray();
  const productsById = new Map(
    products.map((product) => [product._id.toHexString(), product]),
  );

  if (productsById.size !== quantities.size) {
    return {
      success: false,
      error: "One or more products are no longer available.",
    };
  }

  const items: {
    product: ProductDocument;
    quantity: number;
    line: SaleItem;
  }[] = [];
  for (const [productId, quantity] of quantities) {
    const product = productsById.get(productId);
    if (!product) {
      return {
        success: false,
        error: "One or more products are no longer available.",
      };
    }
    items.push({
      product,
      quantity,
      line: {
        productId,
        catalogProductId:
          product.catalogProductId ?? product._id.toHexString(),
        name: product.name,
        sku: product.sku,
        quantity,
        purchasePrice: product.purchasePrice,
        sellingPrice: product.sellingPrice,
        lineTotal: product.sellingPrice * quantity,
        profit: (product.sellingPrice - product.purchasePrice) * quantity,
      },
    });
  }

  const total = items.reduce((sum, item) => sum + item.line.lineTotal, 0);
  const profit = items.reduce((sum, item) => sum + item.line.profit, 0);
  if (!Number.isSafeInteger(total) || !Number.isSafeInteger(profit)) {
    return { success: false, error: "The sale total is too large." };
  }

  let amountTendered: number | undefined;
  let changeDue: number | undefined;
  if (parsed.data.paymentMethod === "Cash") {
    const received = parsed.data.amountTendered;
    if (
      received === undefined ||
      !Number.isSafeInteger(received) ||
      received < total
    ) {
      return {
        success: false,
        error: "Cash received must cover the full sale total.",
      };
    }
    amountTendered = received;
    changeDue = received - total;
  }

  const decremented: { product: ProductDocument; quantity: number }[] = [];
  const restoreStock = async () => {
    await Promise.all(
      decremented.map(({ product, quantity }) =>
        productsCollection.updateOne(
          { _id: product._id, organizationId: access.organizationId },
          { $inc: { stock: quantity }, $set: { updatedAt: new Date() } },
        ),
      ),
    );
  };

  for (const item of items) {
    const update = await productsCollection.updateOne(
      {
        _id: item.product._id,
        organizationId: access.organizationId,
        stock: { $gte: item.quantity },
      },
      { $inc: { stock: -item.quantity }, $set: { updatedAt: new Date() } },
    );
    if (update.matchedCount !== 1) {
      await restoreStock();
      return {
        success: false,
        error: `Not enough stock for ${item.product.name}.`,
      };
    }
    decremented.push({ product: item.product, quantity: item.quantity });
  }

  const createdAt = new Date();
  const sale: SaleDocument = {
    _id: new ObjectId(),
    organizationId: access.organizationId,
    receiptNumber: `JG-${createdAt.getTime()}-${crypto.randomUUID()
      .slice(0, 6)
      .toUpperCase()}`,
    cashierId: access.attendant.id,
    cashierName: access.attendant.name,
    cashierEmail: access.attendant.email,
    paymentMethod: parsed.data.paymentMethod,
    items: items.map((item) => item.line),
    itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
    total,
    profit,
    ...(amountTendered !== undefined && changeDue !== undefined
      ? { amountTendered, changeDue }
      : {}),
    createdAt,
  };

  try {
    await salesCollection.insertOne(sale);
  } catch (error) {
    await restoreStock();
    throw error;
  }

  revalidateTag(getShopAnalyticsCacheTag(access.organizationId), {
    expire: 0,
  });
  return { success: true, data: toSaleDto(sale) };
}
