"use server";

import { auth, database } from "@/lib/auth";
import { getActiveOrganizationContext, getCurrentSession } from "@/lib/auth/access";
import {
  dashboardOrganizationRoles,
  isAssignableOrganizationRole,
  normalizeAccountType,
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

export type OrganizationOption = { id: string; name: string };

export async function listOrganizationsForUserManagement(): Promise<OrganizationOption[]> {
  const session = await getCurrentSession();
  if (!session || session.user.role !== AuthRole.ADMIN) {
    throw new Error("Only system administrators can choose an organization.");
  }

  const organizations = await database
    .collection<{ id: string; name: string }>("organization")
    .find({}, { projection: { id: 1, name: 1 } })
    .sort({ name: 1 })
    .toArray();

  return organizations.map(({ id, name }) => ({ id, name }));
}

async function assertSystemAdminOrganizationAccess(organizationId: string) {
  const session = await getCurrentSession();
  if (!session || session.user.role !== AuthRole.ADMIN) {
    throw new Error("Only system administrators can manage organization users.");
  }

  const organization = await database
    .collection<{ id: string; name: string }>("organization")
    .findOne({ id: organizationId }, { projection: { id: 1, name: 1 } });
  if (!organization) {
    throw new Error("Choose a valid organization.");
  }

  return { session, organization };
}

export async function addUserToOrganizationAsAdmin(
  userId: string,
  organizationId: string,
  accountType: AccountType,
) {
  if (!isAssignableOrganizationRole(accountType)) {
    throw new Error("Choose a valid organization role.");
  }
  const { organization } = await assertSystemAdminOrganizationAccess(organizationId);
  const context = await auth.$context;
  const user = await context.internalAdapter.findUserById(userId);
  if (!user) {
    throw new Error("User not found.");
  }
  const userData = user as typeof user & { role?: string; accountType?: string };
  if (
    userData.role === AuthRole.ADMIN ||
    userData.accountType === AccountType.ADMIN ||
    userData.accountType === AccountType.SUPER_ADMIN
  ) {
    throw new Error("System administrators cannot be added to an organization.");
  }

  const member = await database.collection<{ id: string; role: string }>("member").findOne({
    organizationId: organization.id,
    userId,
  });
  if (member?.role === AccountType.OWNER) {
    throw new Error("The organization owner role cannot be reassigned.");
  }

  if (member) {
    await database
      .collection("member")
      .updateOne({ id: member.id }, { $set: { role: accountType } });
  } else {
    await database.collection("member").insertOne({
      id: crypto.randomUUID(),
      userId,
      organizationId: organization.id,
      role: accountType,
      createdAt: new Date(),
    });
  }
}

export async function createOrganizationUserAsAdmin(
  input: { name: string; email: string; password: string },
  organizationId: string,
  accountType: AccountType,
) {
  const parsedInput = signupSchema.safeParse(input);
  if (!parsedInput.success) {
    throw new Error(parsedInput.error.issues[0]?.message ?? "Invalid user details.");
  }
  if (!isAssignableOrganizationRole(accountType)) {
    throw new Error("Choose a valid organization role.");
  }
  const { organization } = await assertSystemAdminOrganizationAccess(organizationId);
  const context = await auth.$context;
  const email = parsedInput.data.email.trim().toLowerCase();
  if (await context.internalAdapter.findUserByEmail(email)) {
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
    await context.internalAdapter.linkAccount({
      userId: user.id,
      providerId: "credential",
      accountId: user.id,
      password,
    });
    await database.collection("member").insertOne({
      id: crypto.randomUUID(),
      userId: user.id,
      organizationId: organization.id,
      role: accountType,
      createdAt: new Date(),
    });
  } catch (error) {
    await context.internalAdapter.deleteUser(user.id);
    throw error;
  }

  return { userId: user.id };
}

async function getManagedOrganizationMember(memberId: string) {
  const session = await getCurrentSession();
  if (!session) {
    throw new Error("Sign in to manage organization members.");
  }

  const organizationContext = await getActiveOrganizationContext(session);
  if (
    !organizationContext ||
    !dashboardOrganizationRoles.includes(organizationContext.role)
  ) {
    throw new Error("Only an organization owner or manager can manage members.");
  }

  const member = organizationContext.organization.members.find(
    (organizationMember) => organizationMember.id === memberId,
  );
  if (!member) {
    throw new Error("This user is not a member of the active organization.");
  }
  if (member.userId === session.user.id) {
    throw new Error("You cannot manage your own organization membership.");
  }
  if (normalizeAccountType(member.role) === AccountType.OWNER) {
    throw new Error("The organization owner cannot be modified.");
  }

  return { member, organizationContext, session };
}

export async function updateOrganizationMemberRole(
  memberId: string,
  accountType: AccountType,
) {
  if (!isAssignableOrganizationRole(accountType)) {
    throw new Error("Choose a valid organization role.");
  }

  const { member, organizationContext, session } =
    await getManagedOrganizationMember(memberId);
  const result = await database.collection("member").updateOne(
    {
      id: member.id,
      organizationId: organizationContext.organizationId,
      userId: { $ne: session.user.id },
      role: { $ne: AccountType.OWNER },
    },
    { $set: { role: accountType } },
  );
  if (result.matchedCount !== 1) {
    throw new Error("The organization owner cannot be modified.");
  }
}

export async function removeOrganizationMember(memberId: string) {
  const { member, organizationContext, session } =
    await getManagedOrganizationMember(memberId);
  const members = database.collection("member");
  const result = await members.deleteOne({
    id: member.id,
    organizationId: organizationContext.organizationId,
    userId: { $ne: session.user.id },
    role: { $ne: AccountType.OWNER },
  });
  if (result.deletedCount !== 1) {
    throw new Error("The organization owner cannot be removed.");
  }

  const remainingMembership = await members.findOne({
    userId: member.userId,
  });
  if (!remainingMembership) {
    const context = await auth.$context;
    const user = await context.internalAdapter.findUserById(member.userId);
    if (
      user &&
      normalizeAccountType(
        (user as typeof user & { accountType?: string }).accountType,
      ) !== AccountType.UNKNOWN
    ) {
      await context.internalAdapter.updateUser(member.userId, {
        accountType: AccountType.USER,
        role: AuthRole.USER,
      });
    }
  }
}
