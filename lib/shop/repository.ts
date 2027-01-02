import "server-only";

import { unstable_cache } from "next/cache";
import { database } from "@/lib/auth";
import type {
  ProductDocument,
  ProductDto,
  SaleDocument,
  SaleDto,
  ShopAnalyticsData,
  ShopAnalyticsPeriodData,
  ShopAnalyticsPeriod,
  ShopProductComparisonDto,
  ShopProductSalesDto,
  ShopDashboardData,
  ShopRestockDocument,
  ShopRestockDto,
} from "./types";

export const productsCollection =
  database.collection<ProductDocument>("shopProducts");
export const salesCollection = database.collection<SaleDocument>("shopSales");
export const restocksCollection =
  database.collection<ShopRestockDocument>("shopRestocks");

export function getShopAnalyticsCacheTag(organizationId: string) {
  return `shop-analytics:${organizationId}`;
}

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
      restocksCollection.createIndex(
        { organizationId: 1, createdAt: -1 },
        { name: "shop_restocks_by_date" },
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
    catalogProductId: product.catalogProductId ?? product._id.toHexString(),
    restockId: product.restockId,
    updatedAt: product.updatedAt.toISOString(),
  };
}

export function toRestockDto(restock: ShopRestockDocument): ShopRestockDto {
  return {
    id: restock._id.toHexString(),
    organizationId: restock.organizationId,
    attendantId: restock.attendantId,
    attendantName: restock.attendantName,
    attendantEmail: restock.attendantEmail,
    items: restock.items,
    totalCost: restock.totalCost,
    createdAt: restock.createdAt.toISOString(),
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

export async function getShopAnalyticsData(
  organizationId: string,
  organizationName: string,
  period: ShopAnalyticsPeriod,
): Promise<ShopAnalyticsData> {
  await ensureShopIndexes();
  return withShopAnalyticsCache(
    organizationId,
    ["complete", organizationName, period],
    async () => {
      const now = new Date();
      const [periodData, productComparisons] = await Promise.all([
        loadShopAnalyticsPeriodData(
          organizationId,
          organizationName,
          period,
          now,
        ),
        getShopProductComparisons(organizationId, now),
      ]);
      return { ...periodData, productComparisons };
    },
  );
}

export async function getShopAnalyticsPeriodData(
  organizationId: string,
  organizationName: string,
  period: ShopAnalyticsPeriod,
): Promise<ShopAnalyticsPeriodData> {
  await ensureShopIndexes();
  const now = new Date();
  return withShopAnalyticsCache(
    organizationId,
    ["period", organizationName, period],
    () =>
      loadShopAnalyticsPeriodData(
        organizationId,
        organizationName,
        period,
        now,
      ),
  );
}

async function loadShopAnalyticsPeriodData(
  organizationId: string,
  organizationName: string,
  period: ShopAnalyticsPeriod,
  now: Date,
): Promise<ShopAnalyticsPeriodData> {
  const { start, end } = getShopAnalyticsRange(period, now);
  const dateFilter = {
    organizationId,
    createdAt: { $gte: start, $lt: end },
  };
  const [products, sales, restocks] = await Promise.all([
    productsCollection.find({ organizationId }).sort({ name: 1 }).toArray(),
    salesCollection.find(dateFilter).sort({ createdAt: -1 }).toArray(),
    restocksCollection.find(dateFilter).sort({ createdAt: -1 }).toArray(),
  ]);
  return {
    organizationName,
    products: products.map(toProductDto),
    sales: sales.map(toSaleDto),
    restocks: restocks.map(toRestockDto),
  };
}

function withShopAnalyticsCache<T>(
  organizationId: string,
  keyParts: string[],
  load: () => Promise<T>,
) {
  const dateKey = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Nairobi",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
  return unstable_cache(load, ["shop-analytics", organizationId, dateKey, ...keyParts], {
    tags: [getShopAnalyticsCacheTag(organizationId)],
    revalidate: 300,
  })();
}

async function getShopProductComparisons(
  organizationId: string,
  now: Date,
): Promise<ShopAnalyticsData["productComparisons"]> {
  const week = getShopAnalyticsRange("week", now);
  const month = getShopAnalyticsRange("month", now);
  const year = getShopAnalyticsRange("year", now);
  const queryStart = week.start < year.start ? week.start : year.start;
  const calendar = new Intl.DateTimeFormat("en", {
    timeZone: "Africa/Nairobi",
    year: "numeric",
    month: "numeric",
  }).formatToParts(now);
  const currentYear = Number(
    calendar.find((part) => part.type === "year")?.value,
  );
  const currentMonth = Number(
    calendar.find((part) => part.type === "month")?.value,
  );
  const categories = {
    week: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    month: Array.from(
      { length: new Date(Date.UTC(currentYear, currentMonth, 0)).getUTCDate() },
      (_, index) => String(index + 1),
    ),
    year: Array.from({ length: 12 }, (_, index) =>
      new Intl.DateTimeFormat("en", { month: "short", timeZone: "UTC" }).format(
        new Date(Date.UTC(currentYear, index, 1)),
      ),
    ),
  };
  const [results] = await salesCollection
    .aggregate<{
      week: ShopProductSalesDto[];
      month: ShopProductSalesDto[];
      year: ShopProductSalesDto[];
    }>([
      {
        $match: {
          organizationId,
          createdAt: { $gte: queryStart, $lt: year.end },
        },
      },
      {
        $sort: { createdAt: -1 },
      },
      {
        $facet: {
          week: [
            { $match: { createdAt: { $gte: week.start, $lt: week.end } } },
            { $unwind: "$items" },
            {
              $group: {
                _id: {
                  productId: {
                    $ifNull: ["$items.catalogProductId", "$items.name"],
                  },
                  bucket: {
                    $isoDayOfWeek: {
                      date: "$createdAt",
                      timezone: "Africa/Nairobi",
                    },
                  },
                },
                name: { $first: "$items.name" },
                quantity: { $sum: "$items.quantity" },
              },
            },
            {
              $project: {
                _id: 0,
                id: "$_id.productId",
                name: "$name",
                bucket: "$_id.bucket",
                quantity: 1,
              },
            },
          ],
          month: [
            { $match: { createdAt: { $gte: month.start, $lt: month.end } } },
            { $unwind: "$items" },
            {
              $group: {
                _id: {
                  productId: {
                    $ifNull: ["$items.catalogProductId", "$items.name"],
                  },
                  bucket: {
                    $dayOfMonth: {
                      date: "$createdAt",
                      timezone: "Africa/Nairobi",
                    },
                  },
                },
                name: { $first: "$items.name" },
                quantity: { $sum: "$items.quantity" },
              },
            },
            {
              $project: {
                _id: 0,
                id: "$_id.productId",
                name: "$name",
                bucket: "$_id.bucket",
                quantity: 1,
              },
            },
          ],
          year: [
            { $match: { createdAt: { $gte: year.start, $lt: year.end } } },
            { $unwind: "$items" },
            {
              $group: {
                _id: {
                  productId: {
                    $ifNull: ["$items.catalogProductId", "$items.name"],
                  },
                  bucket: {
                    $month: {
                      date: "$createdAt",
                      timezone: "Africa/Nairobi",
                    },
                  },
                },
                name: { $first: "$items.name" },
                quantity: { $sum: "$items.quantity" },
              },
            },
            {
              $project: {
                _id: 0,
                id: "$_id.productId",
                name: "$name",
                bucket: "$_id.bucket",
                quantity: 1,
              },
            },
          ],
        },
      },
    ])
    .toArray();

  return {
    week: buildProductComparison(results?.week ?? [], categories.week),
    month: buildProductComparison(results?.month ?? [], categories.month),
    year: buildProductComparison(results?.year ?? [], categories.year),
  };
}

function buildProductComparison(
  rows: ShopProductSalesDto[],
  categories: string[],
): ShopProductComparisonDto {
  const series = new Map<
    string,
    { id: string; name: string; quantities: number[] }
  >();
  for (const row of rows) {
    let product = series.get(row.id);
    if (!product) {
      product = {
        id: row.id,
        name: row.name,
        quantities: Array(categories.length).fill(0),
      };
      series.set(row.id, product);
    }
    product.quantities[row.bucket - 1] = row.quantity;
  }
  return {
    categories,
    products: [...series.values()].sort((left, right) =>
      left.name.localeCompare(right.name),
    ),
  };
}

function getShopAnalyticsRange(period: ShopAnalyticsPeriod, now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Nairobi",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const year = Number(parts.find((part) => part.type === "year")?.value);
  const month = Number(parts.find((part) => part.type === "month")?.value);
  const day = Number(parts.find((part) => part.type === "day")?.value);
  const today = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  let start = today;
  let end = shiftAnalyticsDate(today, 1);

  if (period === "week") {
    const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
    start = shiftAnalyticsDate(today, weekday === 0 ? -6 : 1 - weekday);
    end = shiftAnalyticsDate(start, 7);
  } else if (period === "month") {
    start = `${year}-${String(month).padStart(2, "0")}-01`;
    end =
      month === 12
        ? `${year + 1}-01-01`
        : `${year}-${String(month + 1).padStart(2, "0")}-01`;
  } else if (period === "year") {
    start = `${year}-01-01`;
    end = `${year + 1}-01-01`;
  }
  return {
    start: new Date(`${start}T00:00:00+03:00`),
    end: new Date(`${end}T00:00:00+03:00`),
  };
}

function shiftAnalyticsDate(value: string, days: number) {
  const [year, month, day] = value.split("-").map(Number);
  const shifted = new Date(Date.UTC(year, month - 1, day + days));
  return [
    shifted.getUTCFullYear(),
    String(shifted.getUTCMonth() + 1).padStart(2, "0"),
    String(shifted.getUTCDate()).padStart(2, "0"),
  ].join("-");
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
      .aggregate<{
        _id: null;
        salesCount: number;
        revenue: number;
        profit: number;
      }>([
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
