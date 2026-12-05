import "server-only";

import { database } from "@/lib/auth";
import type {
  ProductDocument,
  ProductDto,
  SaleDocument,
  SaleDto,
  ShopDashboardData,
} from "./types";

export const productsCollection =
  database.collection<ProductDocument>("shopProducts");
export const salesCollection =
  database.collection<SaleDocument>("shopSales");

let indexesPromise: Promise<void> | undefined;

export function ensureShopIndexes() {
  if (!indexesPromise) {
    indexesPromise = Promise.all([
      productsCollection.createIndex(
        { organizationId: 1, sku: 1 },
        { unique: true, name: "shop_product_sku_per_organization" },
      ),
      productsCollection.createIndex(
        { organizationId: 1, name: 1 },
        { name: "shop_products_by_name" },
      ),
      salesCollection.createIndex(
        { organizationId: 1, createdAt: -1 },
        { name: "shop_sales_by_date" },
      ),
      salesCollection.createIndex(
        { organizationId: 1, receiptNumber: 1 },
        { unique: true, name: "shop_receipt_per_organization" },
      ),
    ])
      .then(() => undefined)
      .catch((error: unknown) => {
        indexesPromise = undefined;
        throw error;
      });
  }
  return indexesPromise;
}

export function toProductDto(product: ProductDocument): ProductDto {
  return {
    id: product._id.toHexString(),
    name: product.name,
    category: product.category,
    sku: product.sku,
    purchasePrice: product.purchasePrice,
    sellingPrice: product.sellingPrice,
    stock: product.stock,
    updatedAt: product.updatedAt.toISOString(),
  };
}

export function toSaleDto(sale: SaleDocument): SaleDto {
  return {
    id: sale._id.toHexString(),
    receiptNumber: sale.receiptNumber,
    cashierId: sale.cashierId,
    cashierName: sale.cashierName,
    cashierEmail: sale.cashierEmail,
    paymentMethod: sale.paymentMethod,
    items: sale.items,
    itemCount: sale.itemCount,
    total: sale.total,
    profit: sale.profit,
    amountTendered: sale.amountTendered,
    changeDue: sale.changeDue,
    createdAt: sale.createdAt.toISOString(),
  };
}

export async function getShopDashboardData(
  organizationId: string,
  dayStart: Date,
  dayEnd: Date,
): Promise<ShopDashboardData> {
  await ensureShopIndexes();

  const dateFilter = {
    organizationId,
    createdAt: { $gte: dayStart, $lt: dayEnd },
  };
  const [products, sales, summaryRows] = await Promise.all([
    productsCollection
      .find({ organizationId })
      .sort({ name: 1 })
      .limit(1000)
      .toArray(),
    salesCollection
      .find(dateFilter)
      .sort({ createdAt: -1 })
      .limit(300)
      .toArray(),
    salesCollection
      .aggregate<{ _id: null; salesCount: number; revenue: number; profit: number }>([
        { $match: dateFilter },
        {
          $group: {
            _id: null,
            salesCount: { $sum: 1 },
            revenue: { $sum: "$total" },
            profit: { $sum: "$profit" },
          },
        },
      ])
      .toArray(),
  ]);
  const summary = summaryRows[0];

  return {
    products: products.map(toProductDto),
    sales: sales.map(toSaleDto),
    summary: {
      salesCount: summary?.salesCount ?? 0,
      revenue: summary?.revenue ?? 0,
      profit: summary?.profit ?? 0,
    },
  };
}
