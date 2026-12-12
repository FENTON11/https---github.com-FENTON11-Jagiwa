import type { ObjectId } from "mongodb";
import type { AccountType } from "@/typing";

export type SecurityShiftAttendanceStatus =
  | "upcoming"
  | "awaiting"
  | "present"
  | "absent"
  | "complete";
export type RecordedShiftStatus = "present" | "absent";

export interface SecurityOfficerDocument {
  _id: ObjectId;
  organizationId: string;
  name: string;
  nationalId: string;
  phone?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface SecurityOfficerDto {
  id: string;
  name: string;
  nationalId: string;
  phone: string;
  createdAt: string;
}

export interface SecurityGateLogDocument {
  _id: ObjectId;
  organizationId: string;
  personName: string;
  nationalId: string;
  organizationOrCompany: string;
  purpose: string;
  itemsBrought: string;
  itemsTakenOut: string;
  dateKey: string;
  arrivalAt: Date;
  leftAt?: Date;
  recordedById: string;
  recordedByName: string;
  updatedById?: string;
  updatedByName?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface SecurityGateLogDto {
  id: string;
  personName: string;
  nationalId: string;
  organizationOrCompany: string;
  purpose: string;
  itemsBrought: string;
  itemsTakenOut: string;
  dateKey: string;
  arrivalAt: string;
  leftAt?: string;
  recordedById: string;
  recordedByName: string;
  updatedByName?: string;
  createdAt: string;
}

export interface SecurityShiftDocument {
  _id: ObjectId;
  organizationId: string;
  officerId: string;
  officerName: string;
  officerNationalId: string;
  dateKey: string;
  startsAt: Date;
  endsAt: Date;
  attendance?: RecordedShiftStatus;
  actualArrivalAt?: Date;
  actualLeavingAt?: Date;
  assignedById: string;
  assignedByName: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface SecurityShiftDto {
  id: string;
  officerId: string;
  officerName: string;
  officerNationalId: string;
  dateKey: string;
  startsAt: string;
  endsAt: string;
  attendance: SecurityShiftAttendanceStatus;
  attendanceRecorded: boolean;
  actualArrivalAt?: string;
  actualLeavingAt?: string;
  assignedByName: string;
  createdAt: string;
}

export interface SecurityAccess {
  organizationId: string;
  organizationName: string;
  user: {
    id: string;
    name: string;
    email: string;
    role: AccountType;
  };
}

export interface SecurityDashboardData {
  officers: SecurityOfficerDto[];
  gateLogs: SecurityGateLogDto[];
  shifts: SecurityShiftDto[];
}
