"use server";

import { ObjectId } from "mongodb";
import { z } from "zod";
import { getSecurityAccess } from "@/lib/security/access";
import {
  atNairobiTime,
  dateKeyAfter,
  getNairobiDateKey,
  isValidDateKey,
} from "@/lib/security/time";
import {
  ensureSecurityIndexes,
  securityOfficersCollection,
  securityShiftsCollection,
  toSecurityShiftDto,
} from "@/lib/security/repository";
import type {
  RecordedShiftStatus,
  SecurityShiftDto,
} from "@/lib/security/types";
import type { SecurityActionResult } from "./security-officers";

const timePattern = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
const shiftSchema = z.object({
  officerId: z.string().refine(ObjectId.isValid),
  dateKey: z.string().refine(isValidDateKey),
  startTime: z.string().regex(timePattern),
  endTime: z.string().regex(timePattern),
});
const attendanceSchema = z.object({
  status: z.enum(["present", "absent"]),
  arrivalTime: z.string().regex(timePattern).optional(),
  leavingTime: z.string().regex(timePattern).optional(),
});
const idSchema = z.string().refine(ObjectId.isValid);

function getShiftTimes(dateKey: string, startTime: string, endTime: string) {
  const startsAt = atNairobiTime(dateKey, startTime);
  let endsAt = atNairobiTime(dateKey, endTime);
  if (endsAt <= startsAt) {
    endsAt = atNairobiTime(dateKeyAfter(dateKey, 1), endTime);
  }
  if (endsAt.getTime() - startsAt.getTime() > 24 * 60 * 60 * 1000) {
    return null;
  }
  return { startsAt, endsAt };
}

async function findOfficer(officerId: string, organizationId: string) {
  return securityOfficersCollection.findOne({
    _id: new ObjectId(officerId),
    organizationId,
  });
}

async function hasOverlappingShift(
  organizationId: string,
  officerId: string,
  startsAt: Date,
  endsAt: Date,
  excludedShiftId?: ObjectId,
) {
  return securityShiftsCollection.findOne({
    organizationId,
    officerId,
    ...(excludedShiftId ? { _id: { $ne: excludedShiftId } } : {}),
    startsAt: { $lt: endsAt },
    endsAt: { $gt: startsAt },
  });
}

export async function createSecurityShiftAction(
  input: unknown,
  requestedOrganizationId?: string,
): Promise<SecurityActionResult<SecurityShiftDto>> {
  const parsed = shiftSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "Enter a valid officer, date, and shift time." };
  }
  const access = await getSecurityAccess(requestedOrganizationId);
  if (!access) {
    return { success: false, error: "You cannot schedule security shifts." };
  }
  await ensureSecurityIndexes();

  const times = getShiftTimes(
    parsed.data.dateKey,
    parsed.data.startTime,
    parsed.data.endTime,
  );
  if (!times) {
    return { success: false, error: "A shift cannot be longer than 24 hours." };
  }
  const officer = await findOfficer(parsed.data.officerId, access.organizationId);
  if (!officer) {
    return { success: false, error: "Choose an officer in this organization." };
  }
  const overlappingShift = await hasOverlappingShift(
    access.organizationId,
    officer._id.toHexString(),
    times.startsAt,
    times.endsAt,
  );
  if (overlappingShift) {
    return {
      success: false,
      error: "This officer already has an overlapping shift.",
    };
  }

  const now = new Date();
  const shift = {
    _id: new ObjectId(),
    organizationId: access.organizationId,
    officerId: officer._id.toHexString(),
    officerName: officer.name,
    officerNationalId: officer.nationalId,
    dateKey: parsed.data.dateKey,
    ...times,
    assignedById: access.user.id,
    assignedByName: access.user.name,
    createdAt: now,
    updatedAt: now,
  };
  await securityShiftsCollection.insertOne(shift);
  return {
    success: true,
    data: toSecurityShiftDto(shift, now),
  };
}

export async function updateSecurityShiftAction(
  shiftId: string,
  input: unknown,
  requestedOrganizationId?: string,
): Promise<SecurityActionResult<SecurityShiftDto>> {
  const parsedId = idSchema.safeParse(shiftId);
  const parsedShift = shiftSchema.safeParse(input);
  if (!parsedId.success || !parsedShift.success) {
    return { success: false, error: "Enter a valid officer, date, and shift time." };
  }
  const access = await getSecurityAccess(requestedOrganizationId);
  if (!access) {
    return { success: false, error: "You cannot update security shifts." };
  }
  await ensureSecurityIndexes();

  const id = new ObjectId(parsedId.data);
  const existing = await securityShiftsCollection.findOne({
    _id: id,
    organizationId: access.organizationId,
  });
  if (!existing) {
    return { success: false, error: "This security shift could not be found." };
  }
  if (existing.attendance || existing.actualArrivalAt) {
    return {
      success: false,
      error: "A shift with recorded attendance cannot be edited.",
    };
  }
  const times = getShiftTimes(
    parsedShift.data.dateKey,
    parsedShift.data.startTime,
    parsedShift.data.endTime,
  );
  if (!times) {
    return { success: false, error: "A shift cannot be longer than 24 hours." };
  }
  const officer = await findOfficer(
    parsedShift.data.officerId,
    access.organizationId,
  );
  if (!officer) {
    return { success: false, error: "Choose an officer in this organization." };
  }
  const overlappingShift = await hasOverlappingShift(
    access.organizationId,
    officer._id.toHexString(),
    times.startsAt,
    times.endsAt,
    id,
  );
  if (overlappingShift) {
    return {
      success: false,
      error: "This officer already has an overlapping shift.",
    };
  }

  const now = new Date();
  const update = await securityShiftsCollection.updateOne(
    { _id: id, organizationId: access.organizationId },
    {
      $set: {
        officerId: officer._id.toHexString(),
        officerName: officer.name,
        officerNationalId: officer.nationalId,
        dateKey: parsedShift.data.dateKey,
        ...times,
        updatedAt: now,
      },
    },
  );
  if (!update.matchedCount) {
    return { success: false, error: "This security shift could not be updated." };
  }
  const shift = await securityShiftsCollection.findOne({
    _id: id,
    organizationId: access.organizationId,
  });
  if (!shift) throw new Error("The updated security shift could not be loaded.");
  return { success: true, data: toSecurityShiftDto(shift, now) };
}

export async function deleteSecurityShiftAction(
  shiftId: string,
  requestedOrganizationId?: string,
): Promise<SecurityActionResult<{ id: string }>> {
  const parsedId = idSchema.safeParse(shiftId);
  if (!parsedId.success) {
    return { success: false, error: "Choose a valid security shift." };
  }
  const access = await getSecurityAccess(requestedOrganizationId);
  if (!access) {
    return { success: false, error: "You cannot delete security shifts." };
  }
  await ensureSecurityIndexes();

  const id = new ObjectId(parsedId.data);
  const result = await securityShiftsCollection.deleteOne({
    _id: id,
    organizationId: access.organizationId,
    attendance: { $exists: false },
    actualArrivalAt: { $exists: false },
  });
  if (!result.deletedCount) {
    return {
      success: false,
      error: "This shift was not found or already has attendance recorded.",
    };
  }
  return { success: true, data: { id: parsedId.data } };
}

export async function saveSecurityShiftAttendanceAction(
  shiftId: string,
  status: RecordedShiftStatus,
  arrivalTime?: string,
  leavingTime?: string,
  requestedOrganizationId?: string,
): Promise<SecurityActionResult<SecurityShiftDto>> {
  const parsedId = idSchema.safeParse(shiftId);
  const parsedAttendance = attendanceSchema.safeParse({
    status,
    ...(arrivalTime ? { arrivalTime } : {}),
    ...(leavingTime ? { leavingTime } : {}),
  });
  if (!parsedId.success || !parsedAttendance.success) {
    return { success: false, error: "Enter valid shift attendance details." };
  }
  const access = await getSecurityAccess(requestedOrganizationId);
  if (!access) {
    return { success: false, error: "You cannot record shift attendance." };
  }
  await ensureSecurityIndexes();

  const id = new ObjectId(parsedId.data);
  const shift = await securityShiftsCollection.findOne({
    _id: id,
    organizationId: access.organizationId,
  });
  if (!shift) {
    return { success: false, error: "This security shift could not be found." };
  }
  const now = new Date();
  const todayKey = getNairobiDateKey(now);
  if (shift.dateKey > todayKey) {
    return { success: false, error: "Future shifts cannot be marked attended." };
  }

  if (parsedAttendance.data.status === "absent") {
    if (shift.endsAt > now) {
      return {
        success: false,
        error: "A shift cannot be marked absent before its scheduled end.",
      };
    }
    await securityShiftsCollection.updateOne(
      { _id: id, organizationId: access.organizationId },
      {
        $set: { attendance: "absent", updatedAt: now },
        $unset: {
          actualArrivalAt: true,
          actualLeavingAt: true,
        },
      },
    );
  } else {
    const arrivalTimeValue = parsedAttendance.data.arrivalTime;
    if (!arrivalTimeValue) {
      return { success: false, error: "Enter the officer's arrival time." };
    }
    const actualArrivalAt = atNairobiTime(shift.dateKey, arrivalTimeValue);
    const leavingTimeValue = parsedAttendance.data.leavingTime;
    let actualLeavingAt = leavingTimeValue
      ? atNairobiTime(shift.dateKey, leavingTimeValue)
      : undefined;
    if (
      actualLeavingAt &&
      leavingTimeValue &&
      actualLeavingAt <= actualArrivalAt &&
      shift.endsAt > atNairobiTime(shift.dateKey, "23:59")
    ) {
      actualLeavingAt = atNairobiTime(
        dateKeyAfter(shift.dateKey, 1),
        leavingTimeValue,
      );
    }
    if (shift.endsAt < now && !actualLeavingAt) {
      return {
        success: false,
        error: "Past shift attendance requires both arrival and leaving times.",
      };
    }
    if (
      actualArrivalAt > now ||
      (actualLeavingAt !== undefined && actualLeavingAt > now)
    ) {
      return { success: false, error: "Shift attendance times cannot be in the future." };
    }
    if (actualLeavingAt && actualLeavingAt <= actualArrivalAt) {
      return {
        success: false,
        error: "Leaving time must be later than arrival time.",
      };
    }
    const update = actualLeavingAt
      ? {
          $set: {
            attendance: "present" as const,
            actualArrivalAt,
            actualLeavingAt,
            updatedAt: now,
          },
        }
      : {
          $set: {
            attendance: "present" as const,
            actualArrivalAt,
            updatedAt: now,
          },
          $unset: { actualLeavingAt: true as const },
        };
    await securityShiftsCollection.updateOne(
      { _id: id, organizationId: access.organizationId },
      update,
    );
  }

  const updatedShift = await securityShiftsCollection.findOne({
    _id: id,
    organizationId: access.organizationId,
  });
  if (!updatedShift) {
    throw new Error("The updated security shift could not be loaded.");
  }
  return {
    success: true,
    data: toSecurityShiftDto(updatedShift, now),
  };
}
