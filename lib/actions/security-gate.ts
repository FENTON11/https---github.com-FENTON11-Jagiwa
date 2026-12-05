"use server";

import { ObjectId } from "mongodb";
import { z } from "zod";
import { getSecurityAccess } from "@/lib/security/access";
import {
  ensureSecurityIndexes,
  securityGateLogsCollection,
  toSecurityGateLogDto,
} from "@/lib/security/repository";
import {
  atNairobiTime,
  getNairobiDateKey,
  isValidDateKey,
} from "@/lib/security/time";
import type { SecurityGateLogDto } from "@/lib/security/types";
import type { SecurityActionResult } from "./security-officers";

const timePattern = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
const gateLogSchema = z.object({
  personName: z.string().trim().min(2).max(100),
  nationalId: z.string().trim().max(30).default(""),
  organizationOrCompany: z.string().trim().max(100).default(""),
  purpose: z.string().trim().min(2).max(300),
  itemsBrought: z.string().trim().max(1000).default(""),
  itemsTakenOut: z.string().trim().max(1000).default(""),
  dateKey: z.string().refine(isValidDateKey),
  arrivalTime: z.string().regex(timePattern),
  leavingTime: z.string().regex(timePattern).optional(),
});
const idSchema = z.string().refine(ObjectId.isValid);

function validateLogTimes(
  dateKey: string,
  arrivalTime: string,
  leavingTime: string | undefined,
  now: Date,
): { error: string } | { arrivalAt: Date; leftAt?: Date } {
  const todayKey = getNairobiDateKey(now);
  if (dateKey > todayKey) {
    return { error: "Gate visits cannot be recorded for a future date." };
  }
  const arrivalAt = atNairobiTime(dateKey, arrivalTime);
  const leftAt = leavingTime ? atNairobiTime(dateKey, leavingTime) : undefined;
  if (dateKey < todayKey && !leftAt) {
    return { error: "Past gate records require an arrival and leaving time." };
  }
  if (arrivalAt > now || (leftAt && leftAt > now)) {
    return { error: "Gate arrival and leaving times cannot be in the future." };
  }
  if (leftAt && leftAt <= arrivalAt) {
    return { error: "Leaving time must be later than arrival time." };
  }
  return { arrivalAt, ...(leftAt ? { leftAt } : {}) };
}

function makeDocumentFields(
  data: z.infer<typeof gateLogSchema>,
  arrivalAt: Date,
  leftAt: Date | undefined,
) {
  return {
    personName: data.personName,
    nationalId: data.nationalId.replace(/\s+/g, "").toUpperCase(),
    organizationOrCompany: data.organizationOrCompany,
    purpose: data.purpose,
    itemsBrought: data.itemsBrought,
    itemsTakenOut: data.itemsTakenOut,
    dateKey: data.dateKey,
    arrivalAt,
    ...(leftAt ? { leftAt } : {}),
  };
}

export async function createSecurityGateLogAction(
  input: unknown,
  requestedOrganizationId?: string,
): Promise<SecurityActionResult<SecurityGateLogDto>> {
  const parsed = gateLogSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "Enter valid gate log details." };
  }
  const access = await getSecurityAccess(requestedOrganizationId);
  if (!access) {
    return { success: false, error: "You cannot record gate visits." };
  }

  const now = new Date();
  const times = validateLogTimes(
    parsed.data.dateKey,
    parsed.data.arrivalTime,
    parsed.data.leavingTime,
    now,
  );
  if ("error" in times) return { success: false, error: times.error };
  await ensureSecurityIndexes();

  const log = {
    _id: new ObjectId(),
    organizationId: access.organizationId,
    ...makeDocumentFields(parsed.data, times.arrivalAt, times.leftAt),
    recordedById: access.user.id,
    recordedByName: access.user.name,
    createdAt: now,
    updatedAt: now,
  };
  await securityGateLogsCollection.insertOne(log);
  return { success: true, data: toSecurityGateLogDto(log) };
}

export async function updateSecurityGateLogAction(
  logId: string,
  input: unknown,
  requestedOrganizationId?: string,
): Promise<SecurityActionResult<SecurityGateLogDto>> {
  const parsedId = idSchema.safeParse(logId);
  const parsedLog = gateLogSchema.safeParse(input);
  if (!parsedId.success || !parsedLog.success) {
    return { success: false, error: "Enter valid gate log details." };
  }
  const access = await getSecurityAccess(requestedOrganizationId);
  if (!access) {
    return { success: false, error: "You cannot edit gate visits." };
  }

  const now = new Date();
  const times = validateLogTimes(
    parsedLog.data.dateKey,
    parsedLog.data.arrivalTime,
    parsedLog.data.leavingTime,
    now,
  );
  if ("error" in times) return { success: false, error: times.error };
  await ensureSecurityIndexes();
  const id = new ObjectId(parsedId.data);
  const updateFields = {
    ...makeDocumentFields(parsedLog.data, times.arrivalAt, times.leftAt),
    updatedById: access.user.id,
    updatedByName: access.user.name,
    updatedAt: now,
  };
  const update = times.leftAt
    ? { $set: { ...updateFields, leftAt: times.leftAt } }
    : {
        $set: updateFields,
        $unset: { leftAt: true as const },
      };
  const result = await securityGateLogsCollection.updateOne(
    { _id: id, organizationId: access.organizationId },
    update,
  );
  if (!result.matchedCount) {
    return { success: false, error: "This gate record could not be found." };
  }
  const log = await securityGateLogsCollection.findOne({
    _id: id,
    organizationId: access.organizationId,
  });
  if (!log) throw new Error("The updated gate record could not be loaded.");
  return { success: true, data: toSecurityGateLogDto(log) };
}

export async function deleteSecurityGateLogAction(
  logId: string,
  requestedOrganizationId?: string,
): Promise<SecurityActionResult<{ id: string }>> {
  const parsedId = idSchema.safeParse(logId);
  if (!parsedId.success) {
    return { success: false, error: "Choose a valid gate record." };
  }
  const access = await getSecurityAccess(requestedOrganizationId);
  if (!access) {
    return { success: false, error: "You cannot delete gate visits." };
  }
  await ensureSecurityIndexes();
  const result = await securityGateLogsCollection.deleteOne({
    _id: new ObjectId(parsedId.data),
    organizationId: access.organizationId,
  });
  if (!result.deletedCount) {
    return { success: false, error: "This gate record could not be found." };
  }
  return { success: true, data: { id: parsedId.data } };
}
