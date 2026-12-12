import "server-only";

import { database } from "@/lib/auth";
import type {
  SecurityDashboardData,
  SecurityGateLogDocument,
  SecurityGateLogDto,
  SecurityOfficerDocument,
  SecurityOfficerDto,
  SecurityShiftAttendanceStatus,
  SecurityShiftDocument,
  SecurityShiftDto,
} from "./types";

export const securityOfficersCollection =
  database.collection<SecurityOfficerDocument>("securityOfficers");
export const securityGateLogsCollection =
  database.collection<SecurityGateLogDocument>("securityGateLogs");
export const securityShiftsCollection =
  database.collection<SecurityShiftDocument>("securityShifts");

let indexesPromise: Promise<void> | undefined;

export function ensureSecurityIndexes() {
  if (!indexesPromise) {
    indexesPromise = Promise.all([
      securityOfficersCollection.createIndex(
        { organizationId: 1, nationalId: 1 },
        { unique: true, name: "security_officer_id_per_organization" },
      ),
      securityOfficersCollection.createIndex(
        { organizationId: 1, name: 1 },
        { name: "security_officers_by_name" },
      ),
      securityGateLogsCollection.createIndex(
        { organizationId: 1, dateKey: 1, arrivalAt: -1 },
        { name: "security_gate_logs_by_date" },
      ),
      securityShiftsCollection.createIndex(
        { organizationId: 1, dateKey: 1, officerId: 1 },
        { name: "security_shifts_by_day" },
      ),
      securityShiftsCollection.createIndex(
        { organizationId: 1, officerId: 1, startsAt: 1, endsAt: 1 },
        { name: "security_shifts_by_officer" },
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

export function toSecurityOfficerDto(
  officer: SecurityOfficerDocument,
): SecurityOfficerDto {
  return {
    id: officer._id.toHexString(),
    name: officer.name,
    nationalId: officer.nationalId,
    phone: officer.phone ?? "",
    createdAt: officer.createdAt.toISOString(),
  };
}

export function toSecurityGateLogDto(
  log: SecurityGateLogDocument,
): SecurityGateLogDto {
  return {
    id: log._id.toHexString(),
    personName: log.personName,
    nationalId: log.nationalId,
    organizationOrCompany: log.organizationOrCompany,
    purpose: log.purpose,
    itemsBrought: log.itemsBrought,
    itemsTakenOut: log.itemsTakenOut,
    dateKey: log.dateKey,
    arrivalAt: log.arrivalAt.toISOString(),
    ...(log.leftAt ? { leftAt: log.leftAt.toISOString() } : {}),
    recordedById: log.recordedById,
    recordedByName: log.recordedByName,
    ...(log.updatedByName ? { updatedByName: log.updatedByName } : {}),
    createdAt: log.createdAt.toISOString(),
  };
}

export function toSecurityShiftDto(
  shift: SecurityShiftDocument,
  now: Date,
): SecurityShiftDto {
  let attendance: SecurityShiftAttendanceStatus;
  if (shift.attendance === "absent") {
    attendance = "absent";
  } else if (shift.actualArrivalAt) {
    attendance = shift.actualLeavingAt ? "complete" : "present";
  } else if (shift.startsAt > now) {
    attendance = "upcoming";
  } else if (shift.endsAt < now) {
    attendance = "absent";
  } else {
    attendance = "awaiting";
  }

  return {
    id: shift._id.toHexString(),
    officerId: shift.officerId,
    officerName: shift.officerName,
    officerNationalId: shift.officerNationalId,
    dateKey: shift.dateKey,
    startsAt: shift.startsAt.toISOString(),
    endsAt: shift.endsAt.toISOString(),
    attendance,
    attendanceRecorded:
      shift.attendance !== undefined || shift.actualArrivalAt !== undefined,
    ...(shift.actualArrivalAt
      ? { actualArrivalAt: shift.actualArrivalAt.toISOString() }
      : {}),
    ...(shift.actualLeavingAt
      ? { actualLeavingAt: shift.actualLeavingAt.toISOString() }
      : {}),
    assignedByName: shift.assignedByName,
    createdAt: shift.createdAt.toISOString(),
  };
}

export async function getSecurityDashboardData(
  organizationId: string,
  gateDateKey: string,
  shiftDateKey: string,
): Promise<SecurityDashboardData> {
  await ensureSecurityIndexes();
  const [officers, gateLogs, shifts] = await Promise.all([
    securityOfficersCollection
      .find({ organizationId })
      .sort({ name: 1 })
      .limit(2000)
      .toArray(),
    securityGateLogsCollection
      .find({ organizationId, dateKey: gateDateKey })
      .sort({ arrivalAt: -1 })
      .limit(1000)
      .toArray(),
    securityShiftsCollection
      .find({ organizationId, dateKey: shiftDateKey })
      .sort({ startsAt: 1, officerName: 1 })
      .limit(1000)
      .toArray(),
  ]);
  const now = new Date();
  return {
    officers: officers.map(toSecurityOfficerDto),
    gateLogs: gateLogs.map(toSecurityGateLogDto),
    shifts: shifts.map((shift) => toSecurityShiftDto(shift, now)),
  };
}
