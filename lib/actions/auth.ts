"use server";

import { LoginFormData, SignupFormData } from "@/schema/auth";
import { auth } from "../auth";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { AccountType, AuthRole, User } from "@/typing";
import {
  dashboardOrganizationRoles,
  isAssignableOrganizationRole,
  normalizeAccountType,
} from "@/lib/roles";
import {
  getActiveOrganizationContext,
  getCurrentSession,
} from "@/lib/auth/access";

export async function signInWithCredentials(data: LoginFormData) {
  const result = await auth.api.signInEmail({
    body: {
      email: data.email,
      password: data.password,
      callbackURL: "/",
    },
  });

  return { redirectTo: "/workspace" };
}
export async function signUp(data: SignupFormData) {
  const result = await auth.api.signUpEmail({
    body: {
      name: data.name, // required
      email: data.email, // required
      password: data.password, // required
      callbackURL: "/workspace",
    },
  });
  return { redirectTo: "/workspace" };
}
export async function signinWithSocial(provider: "github" | "google") {
  const { url } = await auth.api.signInSocial({
    body: {
      provider,
      callbackURL: "/workspace",
    },
  });
  if (url) {
    redirect(url);
  }
}
export async function listAllUsers(): Promise<User[]> {
  const session = await getCurrentSession();
  if (!session) {
    throw new Error("You are not allowed to view the user list.");
  }

  const isSystemAdmin = session.user.role === AuthRole.ADMIN;
  const organizationContext = isSystemAdmin
    ? null
    : await getActiveOrganizationContext(session);
  if (
    !isSystemAdmin &&
    (!organizationContext ||
      !dashboardOrganizationRoles.includes(organizationContext.role))
  ) {
    throw new Error("You are not allowed to view the user list.");
  }

  const organizationRoles = new Map(
    organizationContext?.organization.members.map((member) => [
      member.userId,
      normalizeAccountType(member.role),
    ]) ?? [],
  );
  const context = await auth.$context;
  const userCount = await context.internalAdapter.countTotalUsers();
  const users = await context.internalAdapter.listUsers(userCount);
  return users
    .filter((user) => {
      const userData = user as typeof user & Partial<User>;
      const accountType = normalizeAccountType(
        userData.accountType,
        userData.role,
      );
      return (
        userData.id !== session.user.id &&
        userData.role !== AuthRole.ADMIN &&
        accountType !== AccountType.ADMIN &&
        accountType !== AccountType.SUPER_ADMIN
      );
    })
    .map((user) => {
      const userData = user as typeof user & Partial<User>;
      return {
        id: user.id,
        email: user.email,
        name: user.name,
        emailVerified: user.emailVerified,
        image: user.image,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
        role: userData.role === AuthRole.ADMIN ? AuthRole.ADMIN : AuthRole.USER,
        accountType: normalizeAccountType(userData.accountType, userData.role),
        organizationRole: organizationRoles.get(user.id),
        isOrganizationMember: organizationRoles.has(user.id),
        canInviteToOrganization: Boolean(organizationContext),
        banned: userData.banned ?? null,
        banReason: userData.banReason,
        banExpires: userData.banExpires,
      };
    });
}
export async function inviteUser(userId: string, accountType: AccountType) {
  const session = await getCurrentSession();
  if (!session) {
    throw new Error("You are not allowed to invite users.");
  }
  if (!isAssignableOrganizationRole(accountType)) {
    throw new Error("You are not allowed to assign this organization role.");
  }

  const organizationContext = await getActiveOrganizationContext(session);
  if (
    !organizationContext ||
    !dashboardOrganizationRoles.includes(organizationContext.role)
  ) {
    throw new Error("Only an organization owner or manager can invite users.");
  }

  const context = await auth.$context;
  const target = await context.internalAdapter.findUserById(userId);
  if (!target) {
    throw new Error("User not found.");
  }
  const targetData = target as typeof target & Partial<User>;
  const targetAccountType = normalizeAccountType(
    targetData.accountType,
    targetData.role,
  );
  if (
    targetData.role === AuthRole.ADMIN ||
    targetAccountType === AccountType.ADMIN ||
    targetAccountType === AccountType.SUPER_ADMIN
  ) {
    throw new Error(
      "System administrators cannot be added to an organization.",
    );
  }

  const member = organizationContext.organization.members.find(
    (organizationMember) => organizationMember.userId === userId,
  );
  if (member && normalizeAccountType(member.role) === AccountType.OWNER) {
    throw new Error("The organization owner role cannot be reassigned.");
  }

  const requestHeaders = await headers();
  if (member) {
    await auth.api.updateMemberRole({
      body: {
        memberId: member.id,
        role: accountType,
        organizationId: organizationContext.organizationId,
      },
      headers: requestHeaders,
    });
  } else {
    await auth.api.addMember({
      body: {
        userId,
        role: accountType,
        organizationId: organizationContext.organizationId,
      },
      headers: requestHeaders,
    });
  }
}
export async function logout() {
  await auth.api.signOut({ headers: (await headers()) as Headers });
}
