"use server";

import { auth } from "@/lib/auth";
import { getActiveOrganizationContext, getCurrentSession } from "@/lib/auth/access";
import {
  dashboardOrganizationRoles,
  isAssignableOrganizationRole,
} from "@/lib/roles";
import { signupSchema } from "@/schema/auth";
import { AccountType, AuthRole } from "@/typing";
import { headers } from "next/headers";

export async function createOrganizationUser(
  input: { name: string; email: string; password: string },
  accountType: AccountType,
) {
  const parsedInput = signupSchema.safeParse(input);
  if (!parsedInput.success) {
    throw new Error(parsedInput.error.issues[0]?.message ?? "Invalid user details.");
  }
  if (!isAssignableOrganizationRole(accountType)) {
    throw new Error("Choose a valid organization role.");
  }

  const session = await getCurrentSession();
  if (!session) {
    throw new Error("Sign in to add organization users.");
  }
  const organizationContext = await getActiveOrganizationContext(session);
  if (
    !organizationContext ||
    !dashboardOrganizationRoles.includes(organizationContext.role)
  ) {
    throw new Error("Only an organization owner or manager can add users.");
  }

  const context = await auth.$context;
  const email = parsedInput.data.email.trim().toLowerCase();
  const existingUser = await context.internalAdapter.findUserByEmail(
    email,
  );
  if (existingUser) {
    throw new Error("An account already uses this email. Add that user instead.");
  }

  const password = await context.password.hash(parsedInput.data.password);
  const user = await context.internalAdapter.createUser({
    email,
    emailVerified: false,
    name: parsedInput.data.name,
    role: AuthRole.USER,
    accountType: AccountType.USER,
  });

  try {
    await context.internalAdapter.updateUser(user.id, {
      accountType: AccountType.USER,
    });
    await context.internalAdapter.linkAccount({
      userId: user.id,
      providerId: "credential",
      accountId: user.id,
      password,
    });
    await auth.api.addMember({
      body: {
        userId: user.id,
        role: accountType,
        organizationId: organizationContext.organizationId,
      },
      headers: await headers(),
    });
  } catch (error) {
    await context.internalAdapter.deleteUser(user.id);
    throw error;
  }

  return { userId: user.id };
}
