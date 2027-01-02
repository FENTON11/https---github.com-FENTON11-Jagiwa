import type { ObjectId } from "mongodb";
import type { AccountType } from "@/typing";

export type PaymentMethod = "Cash" | "Mobile money" | "Card";

export interface ProductDocument {
  _id: ObjectId;
  organizationId: string;
  name: string;
  category: string;
  sku: string;
  purchasePrice: number;
  sellingPrice: number;
  stock: number;
  catalogProductId?: string;
  restockId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ShopRestockDocument {
  _id: ObjectId;
  organizationId: string;
  attendantId: string;
  attendantName: string;
  attendantEmail: string;
  items: {
    productId: string;
    name: string;
    sku: string;
    quantity: number;
    purchasePrice: number;
    sellingPrice: number;
    totalCost: number;
  }[];
  totalCost: number;
  createdAt: Date;
}

export interface ShopRestockDto extends Omit<ShopRestockDocument, "_id" | "createdAt"> {
  id: string;
  createdAt: string;
}

export interface SaleItem {
  productId: string;
  catalogProductId?: string;
  name: string;
  sku: string;
  quantity: number;
  purchasePrice: number;
  sellingPrice: number;
  lineTotal: number;
  profit: number;
}

export interface SaleDocument {
  _id: ObjectId;
  organizationId: string;
  receiptNumber: string;
  cashierId: string;
  cashierName: string;
  cashierEmail: string;
  paymentMethod: PaymentMethod;
  items: SaleItem[];
  itemCount: number;
  total: number;
  profit: number;
  amountTendered?: number;
  changeDue?: number;
  createdAt: Date;
}

export interface ProductDto {
  id: string;
  name: string;
  category: string;
  sku: string;
  purchasePrice: number;
  sellingPrice: number;
  stock: number;
  catalogProductId: string;
  restockId?: string;
  updatedAt: string;
}

export interface SaleDto {
  id: string;
  receiptNumber: string;
  cashierId: string;
  cashierName: string;
  cashierEmail: string;
  paymentMethod: PaymentMethod;
  items: SaleItem[];
  itemCount: number;
  total: number;
  profit: number;
  amountTendered?: number;
  changeDue?: number;
  createdAt: string;
}

export interface ShopAccess {
  organizationId: string;
  organizationName: string;
  attendant: {
    id: string;
    name: string;
    email: string;
    role: AccountType;
  };
}

export interface ShopDashboardData {
  products: ProductDto[];
  sales: SaleDto[];
  summary: {
    salesCount: number;
    revenue: number;
    profit: number;
  };
}

export interface ShopAnalyticsData {
  organizationName: string;
  products: ProductDto[];
  sales: SaleDto[];
  restocks: ShopRestockDto[];
  productComparisons: {
    week: ShopProductComparisonDto;
    month: ShopProductComparisonDto;
    year: ShopProductComparisonDto;
  };
}

export type ShopAnalyticsPeriodData = Omit<
  ShopAnalyticsData,
  "productComparisons"
>;

export type ShopAnalyticsPeriod = "day" | "week" | "month" | "year";

export interface ShopProductComparisonDto {
  categories: string[];
  products: {
    id: string;
    name: string;
    quantities: number[];
  }[];
}

export interface ShopProductSalesDto {
  id: string;
  name: string;
  bucket: number;
  quantity: number;
}
