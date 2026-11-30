import "server-only";

import { auth } from "@/lib/auth";
import {
  getRoleHomePath,
  isPendingUserRole,
  normalizeUserRole,
} from "@/lib/roles";
import { UserRole } from "@/typing";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export async function getCurrentSession() {
  return auth.api.getSession({ headers: await headers() });
}

export async function requireUserRoles(allowedRoles: UserRole[]) {
  const session = await getCurrentSession();

  if (!session) {
    redirect("/sign-in");
  }

  const role = normalizeUserRole(session.user.role);
  if (isPendingUserRole(role)) {
    redirect("/waiting-room");
  }

  if (!allowedRoles.includes(role)) {
    redirect(getRoleHomePath(role));
  }

  return session;
}
