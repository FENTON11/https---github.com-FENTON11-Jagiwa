import "server-only";

import { database } from "@/lib/auth";
import type {
  FarmAttendanceDocument,
  FarmAttendanceDto,
  FarmDashboardData,
  FarmRequestDocument,
  FarmRequestDto,
  FarmWorkerDocument,
  FarmWorkerDto,
} from "./types";

export const farmWorkersCollection =
  database.collection<FarmWorkerDocument>("farmWorkers");
export const farmAttendanceCollection =
  database.collection<FarmAttendanceDocument>("farmAttendance");
export const farmRequestsCollection =
  database.collection<FarmRequestDocument>("farmSupplyRequests");

let indexesPromise: Promise<void> | undefined;

export function ensureFarmIndexes() {
  if (!indexesPromise) {
    indexesPromise = Promise.all([
      farmWorkersCollection.createIndex(
        { organizationId: 1, nationalId: 1 },
        { unique: true, name: "farm_worker_id_per_organization" },
      ),
      farmWorkersCollection.createIndex(
        { organizationId: 1, name: 1 },
        { name: "farm_workers_by_name" },
      ),
      farmAttendanceCollection.createIndex(
        { organizationId: 1, workerId: 1, dateKey: 1 },
        { unique: true, name: "farm_attendance_per_worker_day" },
      ),
      farmAttendanceCollection.createIndex(
        { organizationId: 1, dateKey: 1 },
        { name: "farm_attendance_by_day" },
      ),
      farmRequestsCollection.createIndex(
        { organizationId: 1, createdAt: -1 },
        { name: "farm_requests_by_date" },
      ),
      farmRequestsCollection.createIndex(
        { organizationId: 1, status: 1, createdAt: -1 },
        { name: "farm_requests_by_status" },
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

export function toFarmWorkerDto(worker: FarmWorkerDocument): FarmWorkerDto {
  return {
    id: worker._id.toHexString(),
    name: worker.name,
    nationalId: worker.nationalId,
    phone: worker.phone ?? "",
    createdAt: worker.createdAt.toISOString(),
    updatedAt: worker.updatedAt.toISOString(),
  };
}

export function toFarmAttendanceDto(
  attendance: FarmAttendanceDocument,
  now = new Date(),
): FarmAttendanceDto {
  const end = attendance.checkedOutAt ?? now;
  const duration = Math.max(0, end.getTime() - attendance.checkedInAt.getTime());
  return {
    id: attendance._id.toHexString(),
    workerId: attendance.workerId,
    workerName: attendance.workerName,
    workerNationalId: attendance.workerNationalId,
    dateKey: attendance.dateKey,
    checkedInAt: attendance.checkedInAt.toISOString(),
    ...(attendance.checkedOutAt
      ? { checkedOutAt: attendance.checkedOutAt.toISOString() }
      : {}),
    hoursWorked: Math.round((duration / 3_600_000) * 100) / 100,
  };
}

export function toFarmRequestDto(
  request: FarmRequestDocument,
): FarmRequestDto {
  return {
    id: request._id.toHexString(),
    requestedById: request.requestedById,
    requestedByName: request.requestedByName,
    category: request.category,
    itemName: request.itemName,
    quantity: request.quantity,
    unit: request.unit,
    notes: request.notes,
    status: request.status,
    ...(request.reviewedByName
      ? { reviewedByName: request.reviewedByName }
      : {}),
    ...(request.reviewedAt
      ? { reviewedAt: request.reviewedAt.toISOString() }
      : {}),
    createdAt: request.createdAt.toISOString(),
  };
}

export async function getFarmDashboardData(
  organizationId: string,
  dateKey: string,
): Promise<FarmDashboardData> {
  await ensureFarmIndexes();
  const [workers, attendance, requests] = await Promise.all([
    farmWorkersCollection
      .find({ organizationId })
      .sort({ name: 1 })
      .limit(2000)
      .toArray(),
    farmAttendanceCollection
      .find({ organizationId, dateKey })
      .sort({ checkedInAt: -1 })
      .limit(2000)
      .toArray(),
    farmRequestsCollection
      .find({ organizationId })
      .sort({ createdAt: -1 })
      .limit(300)
      .toArray(),
  ]);
  const now = new Date();
  return {
    workers: workers.map(toFarmWorkerDto),
    attendance: attendance.map((record) => toFarmAttendanceDto(record, now)),
    requests: requests.map(toFarmRequestDto),
  };
}
