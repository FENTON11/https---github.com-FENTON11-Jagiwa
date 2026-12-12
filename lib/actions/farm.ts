"use server";

import { MongoServerError, ObjectId } from "mongodb";
import { z } from "zod";
import { AccountType } from "@/typing";
import { getFarmAccess } from "@/lib/farm/access";
import { normalizeKenyanPhoneNumber } from "@/lib/phone";
import {
  ensureFarmIndexes,
  farmAttendanceCollection,
  farmRequestsCollection,
  farmWorkersCollection,
  toFarmAttendanceDto,
  toFarmRequestDto,
  toFarmWorkerDto,
} from "@/lib/farm/repository";
import type {
  FarmAttendanceDto,
  FarmRequestDto,
  FarmRequestStatus,
  FarmWorkerDto,
} from "@/lib/farm/types";

const workerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  nationalId: z
    .string()
    .trim()
    .min(3)
    .max(30)
    .regex(/^[A-Za-z0-9][A-Za-z0-9 /-]*$/),
  phone: z
    .string()
    .trim()
    .min(1)
    .max(25)
    .transform((value) => normalizeKenyanPhoneNumber(value) ?? "")
    .refine((value) => value.length > 0),
});

const requestSchema = z.object({
  category: z.enum(["Tool", "Fertilizer", "Seed", "Other"]),
  itemName: z.string().trim().min(2).max(100),
  quantity: z.number().int().min(1).max(1_000_000),
  unit: z.string().trim().min(1).max(30),
  notes: z.string().trim().max(500).default(""),
});

const attendanceSchema = z.object({
  workerId: z.string().refine(ObjectId.isValid),
  dateKey: z.string().refine(isValidDateKey),
  checkInTime: z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/),
  checkOutTime: z
    .string()
    .regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/)
    .optional(),
});

const workerIdSchema = z.string().refine(ObjectId.isValid);
const requestIdSchema = z.string().refine(ObjectId.isValid);

export type FarmActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: string };

function normalizeNationalId(value: string) {
  return value.replace(/\s+/g, "").toUpperCase();
}

function isRequestReviewer(role: AccountType) {
  return (
    role === AccountType.OWNER ||
    role === AccountType.MANAGER ||
    role === AccountType.ADMIN ||
    role === AccountType.SUPER_ADMIN
  );
}

function getNairobiDateKey(date: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Nairobi",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  return `${parts.find((part) => part.type === "year")?.value}-${parts.find((part) => part.type === "month")?.value}-${parts.find((part) => part.type === "day")?.value}`;
}

function isValidDateKey(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return (
    !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === value
  );
}

export async function createFarmWorkerAction(
  input: unknown,
  requestedOrganizationId?: string,
): Promise<FarmActionResult<FarmWorkerDto>> {
  const parsed = workerSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error:
        "Enter a valid worker name and ID number, and a valid Kenyan phone number.",
    };
  }
  const access = await getFarmAccess(requestedOrganizationId);
  if (!access) {
    return { success: false, error: "You cannot manage workers for this farm." };
  }

  await ensureFarmIndexes();
  const now = new Date();
  const worker = {
    _id: new ObjectId(),
    organizationId: access.organizationId,
    name: parsed.data.name,
    nationalId: normalizeNationalId(parsed.data.nationalId),
    phone: parsed.data.phone,
    createdAt: now,
    updatedAt: now,
  };
  try {
    await farmWorkersCollection.insertOne(worker);
  } catch (error) {
    if (error instanceof MongoServerError && error.code === 11000) {
      return {
        success: false,
        error: "A worker with that ID number already exists in this organization.",
      };
    }
    throw error;
  }
  return { success: true, data: toFarmWorkerDto(worker) };
}

export async function updateFarmWorkerAction(
  workerId: string,
  input: unknown,
  requestedOrganizationId?: string,
): Promise<FarmActionResult<FarmWorkerDto>> {
  const parsedId = workerIdSchema.safeParse(workerId);
  const parsedWorker = workerSchema.safeParse(input);
  if (!parsedId.success || !parsedWorker.success) {
    return {
      success: false,
      error:
        "Enter a valid worker name and ID number, and a valid Kenyan phone number.",
    };
  }
  const access = await getFarmAccess(requestedOrganizationId);
  if (!access) {
    return { success: false, error: "You cannot manage workers for this farm." };
  }

  await ensureFarmIndexes();
  const id = new ObjectId(parsedId.data);
  try {
    const update = await farmWorkersCollection.updateOne(
      { _id: id, organizationId: access.organizationId },
      {
        $set: {
          name: parsedWorker.data.name,
          nationalId: normalizeNationalId(parsedWorker.data.nationalId),
          phone: parsedWorker.data.phone,
          updatedAt: new Date(),
        },
      },
    );
    if (!update.matchedCount) {
      return { success: false, error: "This worker could not be found." };
    }
  } catch (error) {
    if (error instanceof MongoServerError && error.code === 11000) {
      return {
        success: false,
        error: "A worker with that ID number already exists in this organization.",
      };
    }
    throw error;
  }

  const worker = await farmWorkersCollection.findOne({
    _id: id,
    organizationId: access.organizationId,
  });
  if (!worker) throw new Error("The updated worker could not be loaded.");
  return { success: true, data: toFarmWorkerDto(worker) };
}

export async function deleteFarmWorkerAction(
  workerId: string,
  requestedOrganizationId?: string,
): Promise<FarmActionResult<{ id: string }>> {
  const parsedId = workerIdSchema.safeParse(workerId);
  if (!parsedId.success) {
    return { success: false, error: "Choose a valid worker." };
  }
  const access = await getFarmAccess(requestedOrganizationId);
  if (!access) {
    return { success: false, error: "You cannot manage workers for this farm." };
  }

  await ensureFarmIndexes();
  const id = new ObjectId(parsedId.data);
  const worker = await farmWorkersCollection.findOne({
    _id: id,
    organizationId: access.organizationId,
  });
  if (!worker) {
    return { success: false, error: "This worker could not be found." };
  }
  const activeAttendance = await farmAttendanceCollection.findOne({
    organizationId: access.organizationId,
    workerId: worker._id.toHexString(),
    dateKey: getNairobiDateKey(new Date()),
    checkedOutAt: { $exists: false },
  });
  if (activeAttendance) {
    return {
      success: false,
      error: "Check this worker out before removing them from the farm roster.",
    };
  }

  await farmWorkersCollection.deleteOne({
    _id: id,
    organizationId: access.organizationId,
  });
  return { success: true, data: { id: parsedId.data } };
}

export async function saveFarmAttendanceAction(
  workerId: string,
  dateKey: string,
  checkInTime: string,
  checkOutTime?: string,
  requestedOrganizationId?: string,
): Promise<FarmActionResult<FarmAttendanceDto>> {
  const parsed = attendanceSchema.safeParse({
    workerId,
    dateKey,
    checkInTime,
    ...(checkOutTime ? { checkOutTime } : {}),
  });
  if (!parsed.success) {
    return {
      success: false,
      error: "Choose valid attendance date and arrival/departure times.",
    };
  }
  const access = await getFarmAccess(requestedOrganizationId);
  if (!access) {
    return { success: false, error: "You cannot record farm attendance." };
  }

  const now = new Date();
  const todayKey = getNairobiDateKey(now);
  if (parsed.data.dateKey > todayKey) {
    return { success: false, error: "Attendance cannot be recorded for a future date." };
  }
  const checkedInAt = new Date(
    `${parsed.data.dateKey}T${parsed.data.checkInTime}:00+03:00`,
  );
  const checkedOutAt = parsed.data.checkOutTime
    ? new Date(
        `${parsed.data.dateKey}T${parsed.data.checkOutTime}:00+03:00`,
      )
    : undefined;
  if (parsed.data.dateKey < todayKey && !checkedOutAt) {
    return {
      success: false,
      error: "Past attendance requires both arrival and departure times.",
    };
  }
  if (
    checkedInAt > now ||
    (checkedOutAt !== undefined && checkedOutAt > now)
  ) {
    return {
      success: false,
      error: "Attendance times cannot be in the future.",
    };
  }
  if (checkedOutAt && checkedOutAt <= checkedInAt) {
    return {
      success: false,
      error: "Departure time must be later than arrival time.",
    };
  }

  await ensureFarmIndexes();
  const worker = await farmWorkersCollection.findOne({
    _id: new ObjectId(parsed.data.workerId),
    organizationId: access.organizationId,
  });
  if (!worker) {
    return { success: false, error: "This worker could not be found." };
  }

  const filter = {
    organizationId: access.organizationId,
    workerId: worker._id.toHexString(),
    dateKey: parsed.data.dateKey,
  };
  const updateFields = {
    workerName: worker.name,
    workerNationalId: worker.nationalId,
    checkedInAt,
    updatedAt: now,
  };
  let attendance = await farmAttendanceCollection.findOne(filter);

  if (attendance) {
    const update = checkedOutAt
      ? { $set: { ...updateFields, checkedOutAt } }
      : { $set: updateFields, $unset: { checkedOutAt: true as const } };
    const result = await farmAttendanceCollection.updateOne(filter, update);
    if (!result.matchedCount) {
      return {
        success: false,
        error: "This attendance record changed. Refresh and try again.",
      };
    }
    attendance = await farmAttendanceCollection.findOne(filter);
  } else {
    const newAttendance = {
      _id: new ObjectId(),
      ...filter,
      ...updateFields,
      ...(checkedOutAt ? { checkedOutAt } : {}),
      createdAt: now,
    };
    try {
      await farmAttendanceCollection.insertOne(newAttendance);
      attendance = newAttendance;
    } catch (error) {
      if (error instanceof MongoServerError && error.code === 11000) {
        return {
          success: false,
          error: "This worker's attendance was updated elsewhere. Refresh and retry.",
        };
      }
      throw error;
    }
  }

  if (!attendance) {
    throw new Error("The attendance record could not be loaded.");
  }
  return { success: true, data: toFarmAttendanceDto(attendance, now) };
}

export async function createFarmRequestAction(
  input: unknown,
  requestedOrganizationId?: string,
): Promise<FarmActionResult<FarmRequestDto>> {
  const parsed = requestSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "Enter valid supply request details." };
  }
  const access = await getFarmAccess(requestedOrganizationId);
  if (!access) {
    return { success: false, error: "You cannot create requests for this farm." };
  }

  await ensureFarmIndexes();
  const now = new Date();
  const request = {
    _id: new ObjectId(),
    organizationId: access.organizationId,
    requestedById: access.user.id,
    requestedByName: access.user.name,
    ...parsed.data,
    status: "pending" as const,
    createdAt: now,
    updatedAt: now,
  };
  await farmRequestsCollection.insertOne(request);
  return { success: true, data: toFarmRequestDto(request) };
}

export async function updateFarmRequestAction(
  requestId: string,
  input: unknown,
  requestedOrganizationId?: string,
): Promise<FarmActionResult<FarmRequestDto>> {
  const parsedId = requestIdSchema.safeParse(requestId);
  const parsedRequest = requestSchema.safeParse(input);
  if (!parsedId.success || !parsedRequest.success) {
    return { success: false, error: "Enter valid supply request details." };
  }
  const access = await getFarmAccess(requestedOrganizationId);
  if (!access) {
    return { success: false, error: "You cannot edit requests for this farm." };
  }

  await ensureFarmIndexes();
  const id = new ObjectId(parsedId.data);
  const update = await farmRequestsCollection.updateOne(
    {
      _id: id,
      organizationId: access.organizationId,
      requestedById: access.user.id,
      status: "pending",
    },
    { $set: { ...parsedRequest.data, updatedAt: new Date() } },
  );
  if (!update.matchedCount) {
    return {
      success: false,
      error: "Only your own pending requests can be edited.",
    };
  }
  const request = await farmRequestsCollection.findOne({
    _id: id,
    organizationId: access.organizationId,
  });
  if (!request) throw new Error("The updated request could not be loaded.");
  return { success: true, data: toFarmRequestDto(request) };
}

export async function deleteFarmRequestAction(
  requestId: string,
  requestedOrganizationId?: string,
): Promise<FarmActionResult<{ id: string }>> {
  const parsedId = requestIdSchema.safeParse(requestId);
  if (!parsedId.success) {
    return { success: false, error: "Choose a valid request." };
  }
  const access = await getFarmAccess(requestedOrganizationId);
  if (!access) {
    return { success: false, error: "You cannot remove requests for this farm." };
  }

  await ensureFarmIndexes();
  const request = await farmRequestsCollection.findOne({
    _id: new ObjectId(parsedId.data),
    organizationId: access.organizationId,
    status: "pending",
  });
  if (
    !request ||
    (request.requestedById !== access.user.id &&
      !isRequestReviewer(access.user.role))
  ) {
    return {
      success: false,
      error: "Only the requester or a manager can cancel a pending request.",
    };
  }
  await farmRequestsCollection.deleteOne({
    _id: request._id,
    organizationId: access.organizationId,
    status: "pending",
  });
  return { success: true, data: { id: parsedId.data } };
}

export async function reviewFarmRequestAction(
  requestId: string,
  status: Extract<FarmRequestStatus, "approved" | "declined">,
  requestedOrganizationId?: string,
): Promise<FarmActionResult<FarmRequestDto>> {
  const parsedId = requestIdSchema.safeParse(requestId);
  if (!parsedId.success || !["approved", "declined"].includes(status)) {
    return { success: false, error: "Choose a valid request decision." };
  }
  const access = await getFarmAccess(requestedOrganizationId);
  if (!access || !isRequestReviewer(access.user.role)) {
    return { success: false, error: "Only owners and managers can review requests." };
  }

  await ensureFarmIndexes();
  const id = new ObjectId(parsedId.data);
  const reviewedAt = new Date();
  const update = await farmRequestsCollection.updateOne(
    { _id: id, organizationId: access.organizationId, status: "pending" },
    {
      $set: {
        status,
        reviewedById: access.user.id,
        reviewedByName: access.user.name,
        reviewedAt,
        updatedAt: reviewedAt,
      },
    },
  );
  if (!update.matchedCount) {
    return {
      success: false,
      error: "This request is no longer awaiting review.",
    };
  }
  const request = await farmRequestsCollection.findOne({
    _id: id,
    organizationId: access.organizationId,
  });
  if (!request) throw new Error("The reviewed request could not be loaded.");
  return { success: true, data: toFarmRequestDto(request) };
}
