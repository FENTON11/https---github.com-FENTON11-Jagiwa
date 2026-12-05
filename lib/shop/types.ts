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
  createdAt: Date;
  updatedAt: Date;
}

export interface SaleItem {
  productId: string;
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
