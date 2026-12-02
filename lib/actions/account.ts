"use server";

import { auth } from "@/lib/auth";
import {
  getActiveOrganizationContext,
  getCurrentSession,
} from "@/lib/auth/access";
import { getAccountTypeHomePath, normalizeAccountType } from "@/lib/roles";
import { AccountType, AuthRole } from "@/typing";
import { headers } from "next/headers";

export async function selectAccountType(accountType: AccountType) {
  if (accountType !== AccountType.USER) {
    throw new Error("Choose a supported account type.");
  }

  const session = await getCurrentSession();
  if (!session) {
    throw new Error("Sign in to choose an account type.");
  }
  if (normalizeAccountType(session.user.accountType) !== AccountType.UNKNOWN) {
    throw new Error("Your account type has already been selected.");
  }

  const context = await auth.$context;
  await context.internalAdapter.updateUser(session.user.id, {
    accountType,
    role: AuthRole.USER,
  });

  return { redirectTo: getAccountTypeHomePath(accountType) };
}

export async function createOrganizationForCurrentUser(name: string) {
  const organizationName = name.trim();
  if (organizationName.length < 2 || organizationName.length > 80) {
    throw new Error("Organization name must be between 2 and 80 characters.");
  }

  const session = await getCurrentSession();
  if (!session) {
    throw new Error("Sign in to create an organization.");
  }
  const accountType = normalizeAccountType(session.user.accountType);
  if (
    accountType !== AccountType.UNKNOWN &&
    accountType !== AccountType.OWNER
  ) {
    throw new Error("Your account type has already been selected.");
  }
  if (accountType === AccountType.OWNER) {
    const organizationContext = await getActiveOrganizationContext(session);
    if (organizationContext?.role !== AccountType.OWNER) {
      throw new Error("Only an organization owner can create another organization.");
    }
  }

  const slugBase =
    organizationName
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "organization";
  const slug = `${slugBase}-${crypto.randomUUID().slice(0, 8)}`;
  const requestHeaders = await headers();
  const organization = await auth.api.createOrganization({
    body: {
      name: organizationName,
      slug,
    },
    headers: requestHeaders,
  });
  if (!organization) {
    throw new Error("Unable to create the organization.");
  }

  await auth.api.setActiveOrganization({
    body: { organizationId: organization.id },
    headers: requestHeaders,
  });

  const context = await auth.$context;
  await context.internalAdapter.updateUser(session.user.id, {
    accountType: AccountType.OWNER,
    role: AuthRole.USER,
  });

  return { redirectTo: getAccountTypeHomePath(AccountType.OWNER) };
}
