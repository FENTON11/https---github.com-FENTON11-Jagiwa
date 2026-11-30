"use server";

import { LoginFormData, SignupFormData } from "@/schema/auth";
import { auth } from "../auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { User, UserRole } from "@/typing";
import {
  dashboardRoles,
  getRoleHomePath,
  invitationRoles,
  isPendingUserRole,
  normalizeUserRole,
} from "@/lib/roles";

export async function signInWithCredentials(data: LoginFormData) {
  const result = await auth.api.signInEmail({
    body: {
      email: data.email,
      password: data.password,
      callbackURL: "/",
    },
  });

  return { redirectTo: getRoleHomePath(result.user.role) };
}
export async function signUp(data: SignupFormData) {
  const result = await auth.api.signUpEmail({
    body: {
      name: data.name, // required
      email: data.email, // required
      password: data.password, // required
      callbackURL: "/waiting-room",
    },
  });
  return { redirectTo: getRoleHomePath(result.user.role) };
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
  const requestHeaders = await headers();
  const session = await auth.api.getSession({ headers: requestHeaders });
  const role = normalizeUserRole(session?.user.role);
  if (!session || !dashboardRoles.includes(role)) {
    throw new Error("You are not allowed to view the user list.");
  }

  const users = await auth.api.listUsers({
    query: {
      filterField: "id",
      filterOperator: "ne",
      filterValue: session?.user.id || "",
    },
    // This endpoint requires session cookies.
    headers: requestHeaders,
  });
  return users.users.map((user) => ({
    id: user.id,
    email: user.email,
    name: user.name,
    emailVerified: user.emailVerified,
    image: user.image,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    role: normalizeUserRole(user.role),
    banned: user.banned,
    banReason: user.banReason,
    banExpires: user.banExpires,
  }));
}

export async function inviteUser(userId: string, role: UserRole) {
  const requestHeaders = await headers();
  const session = await auth.api.getSession({ headers: requestHeaders });
  const actorRole = normalizeUserRole(session?.user.role);

  if (!session || !dashboardRoles.includes(actorRole)) {
    throw new Error("You are not allowed to invite users.");
  }

  const allowedRoles =
    actorRole === UserRole.MANAGER
      ? invitationRoles
      : [...invitationRoles, UserRole.MANAGER];
  if (!allowedRoles.includes(role)) {
    throw new Error("You are not allowed to assign this role.");
  }

  const targets = await auth.api.listUsers({
    query: {
      filterField: "id",
      filterOperator: "eq",
      filterValue: userId,
      limit: 1,
    },
    headers: requestHeaders,
  });
  const target = targets.users[0];
  if (!target) {
    throw new Error("User not found.");
  }
  if (!isPendingUserRole(target.role)) {
    throw new Error("This user has already been invited.");
  }

  const context = await auth.$context;
  const updatedUser = await context.internalAdapter.updateUser(userId, { role });
  if (!updatedUser) {
    throw new Error("Unable to grant this user access.");
  }
}
export async function logout() {
  await auth.api.signOut({ headers: (await headers()) as Headers });
}
