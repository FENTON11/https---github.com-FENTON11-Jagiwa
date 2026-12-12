"use server";

import { MongoServerError, ObjectId } from "mongodb";
import { z } from "zod";
import { getSecurityAccess } from "@/lib/security/access";
import { normalizeKenyanPhoneNumber } from "@/lib/phone";
import {
  ensureSecurityIndexes,
  securityOfficersCollection,
  securityShiftsCollection,
  toSecurityOfficerDto,
} from "@/lib/security/repository";
import type { SecurityOfficerDto } from "@/lib/security/types";

const officerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  nationalId: z
    .string()
    .trim()
    .min(3)
    .max(30)
    .regex(/^[A-Za-z0-9][A-Za-z0-9 /-]*$/)
    .refine((value) => value.replace(/\s+/g, "").length >= 3),
  phone: z
    .string()
    .trim()
    .min(1)
    .max(25)
    .transform((value) => normalizeKenyanPhoneNumber(value) ?? "")
    .refine((value) => value.length > 0),
});

const idSchema = z.string().refine(ObjectId.isValid);

export type SecurityActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: string };

function normalizeNationalId(value: string) {
  return value.replace(/\s+/g, "").toUpperCase();
}

export async function createSecurityOfficerAction(
  input: unknown,
  requestedOrganizationId?: string,
): Promise<SecurityActionResult<SecurityOfficerDto>> {
  const parsed = officerSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error:
        "Enter a valid officer name and ID number, and a valid Kenyan phone number.",
    };
  }
  const access = await getSecurityAccess(requestedOrganizationId);
  if (!access) {
    return { success: false, error: "You cannot manage security personnel." };
  }
  await ensureSecurityIndexes();

  const now = new Date();
  const officer = {
    _id: new ObjectId(),
    organizationId: access.organizationId,
    name: parsed.data.name,
    nationalId: normalizeNationalId(parsed.data.nationalId),
    phone: parsed.data.phone,
    createdAt: now,
    updatedAt: now,
  };
  try {
    await securityOfficersCollection.insertOne(officer);
  } catch (error) {
    if (error instanceof MongoServerError && error.code === 11000) {
      return {
        success: false,
        error: "An officer with that ID number already exists in this organization.",
      };
    }
    throw error;
  }
  return { success: true, data: toSecurityOfficerDto(officer) };
}

export async function updateSecurityOfficerAction(
  officerId: string,
  input: unknown,
  requestedOrganizationId?: string,
): Promise<SecurityActionResult<SecurityOfficerDto>> {
  const parsedId = idSchema.safeParse(officerId);
  const parsedOfficer = officerSchema.safeParse(input);
  if (!parsedId.success || !parsedOfficer.success) {
    return {
      success: false,
      error:
        "Enter a valid officer name and ID number, and a valid Kenyan phone number.",
    };
  }
  const access = await getSecurityAccess(requestedOrganizationId);
  if (!access) {
    return { success: false, error: "You cannot manage security personnel." };
  }
  await ensureSecurityIndexes();

  const id = new ObjectId(parsedId.data);
  try {
    const result = await securityOfficersCollection.updateOne(
      { _id: id, organizationId: access.organizationId },
      {
        $set: {
          name: parsedOfficer.data.name,
          nationalId: normalizeNationalId(parsedOfficer.data.nationalId),
          phone: parsedOfficer.data.phone,
          updatedAt: new Date(),
        },
      },
    );
    if (!result.matchedCount) {
      return { success: false, error: "This security officer could not be found." };
    }
  } catch (error) {
    if (error instanceof MongoServerError && error.code === 11000) {
      return {
        success: false,
        error: "An officer with that ID number already exists in this organization.",
      };
    }
    throw error;
  }
  const officer = await securityOfficersCollection.findOne({
    _id: id,
    organizationId: access.organizationId,
  });
  if (!officer) throw new Error("The updated officer could not be loaded.");
  return { success: true, data: toSecurityOfficerDto(officer) };
}

export async function deleteSecurityOfficerAction(
  officerId: string,
  requestedOrganizationId?: string,
): Promise<SecurityActionResult<{ id: string }>> {
  const parsedId = idSchema.safeParse(officerId);
  if (!parsedId.success) {
    return { success: false, error: "Choose a valid security officer." };
  }
  const access = await getSecurityAccess(requestedOrganizationId);
  if (!access) {
    return { success: false, error: "You cannot manage security personnel." };
  }
  await ensureSecurityIndexes();

  const id = new ObjectId(parsedId.data);
  const officer = await securityOfficersCollection.findOne({
    _id: id,
    organizationId: access.organizationId,
  });
  if (!officer) {
    return { success: false, error: "This security officer could not be found." };
  }
  const assignedShift = await securityShiftsCollection.findOne({
    organizationId: access.organizationId,
    officerId: parsedId.data,
    endsAt: { $gte: new Date() },
  });
  if (assignedShift) {
    return {
      success: false,
      error: "Remove or complete this officer's scheduled shifts first.",
    };
  }
  await securityOfficersCollection.deleteOne({
    _id: id,
    organizationId: access.organizationId,
  });
  return { success: true, data: { id: parsedId.data } };
}
