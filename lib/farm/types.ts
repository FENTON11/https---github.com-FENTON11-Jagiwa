import type { ObjectId } from "mongodb";
import type { AccountType } from "@/typing";

export type FarmRequestCategory = "Tool" | "Fertilizer" | "Seed" | "Other";
export type FarmRequestStatus = "pending" | "approved" | "declined";

export interface FarmWorkerDocument {
  _id: ObjectId;
  organizationId: string;
  name: string;
  nationalId: string;
  phone?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface FarmWorkerDto {
  id: string;
  name: string;
  nationalId: string;
  phone: string;
  createdAt: string;
  updatedAt: string;
}

export interface FarmAttendanceDocument {
  _id: ObjectId;
  organizationId: string;
  workerId: string;
  workerName: string;
  workerNationalId: string;
  dateKey: string;
  checkedInAt: Date;
  checkedOutAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface FarmAttendanceDto {
  id: string;
  workerId: string;
  workerName: string;
  workerNationalId: string;
  dateKey: string;
  checkedInAt: string;
  checkedOutAt?: string;
  hoursWorked: number;
}

export interface FarmRequestDocument {
  _id: ObjectId;
  organizationId: string;
  requestedById: string;
  requestedByName: string;
  category: FarmRequestCategory;
  itemName: string;
  quantity: number;
  unit: string;
  notes: string;
  status: FarmRequestStatus;
  reviewedById?: string;
  reviewedByName?: string;
  reviewedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface FarmRequestDto {
  id: string;
  requestedById: string;
  requestedByName: string;
  category: FarmRequestCategory;
  itemName: string;
  quantity: number;
  unit: string;
  notes: string;
  status: FarmRequestStatus;
  reviewedByName?: string;
  reviewedAt?: string;
  createdAt: string;
}

export interface FarmAccess {
  organizationId: string;
  organizationName: string;
  user: {
    id: string;
    name: string;
    email: string;
    role: AccountType;
  };
}

export interface FarmDashboardData {
  workers: FarmWorkerDto[];
  attendance: FarmAttendanceDto[];
  requests: FarmRequestDto[];
}
