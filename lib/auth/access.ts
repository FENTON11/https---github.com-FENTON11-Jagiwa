import "server-only";

import { auth } from "@/lib/auth";
import {
  dashboardOrganizationRoles,
  getAccountTypeHomePath,
  normalizeAccountType,
} from "@/lib/roles";
import { AccountType, AuthRole } from "@/typing";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export async function getCurrentSession() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return null;
  }

  const accountType = normalizeAccountType(
    session.user.accountType,
    session.user.role,
  );
  const role =
    session.user.role === AuthRole.ADMIN ||
    session.user.role === AuthRole.USER
      ? session.user.role
      : accountType === AccountType.ADMIN ||
          accountType === AccountType.SUPER_ADMIN
        ? AuthRole.ADMIN
        : AuthRole.USER;

  if (
    session.user.accountType !== accountType ||
    session.user.role !== role
  ) {
    const context = await auth.$context;
    await context.internalAdapter.updateUser(session.user.id, {
      accountType,
      role,
    });
  }

  return {
    ...session,
    user: {
      ...session.user,
      accountType,
      role,
    },
  };
}

type CurrentSession = NonNullable<Awaited<ReturnType<typeof getCurrentSession>>>;

export async function getActiveOrganizationContext(
  currentSession?: CurrentSession,
) {
  const session = currentSession ?? (await getCurrentSession());
  if (!session || session.user.role === AuthRole.ADMIN) {
    return null;
  }

  const requestHeaders = await headers();
  const organizations = await auth.api.listOrganizations({
    headers: requestHeaders,
  });
  let organizationId = session.session.activeOrganizationId;

  if (!organizationId || !organizations.some((org) => org.id === organizationId)) {
    const firstOrganization = organizations[0];
    if (!firstOrganization) {
      return null;
    }

    organizationId = firstOrganization.id;
    await auth.api.setActiveOrganization({
      body: { organizationId },
      headers: requestHeaders,
    });
  }

  const organization = await auth.api.getFullOrganization({
    query: { organizationId, membersLimit: 1000 },
    headers: requestHeaders,
  });
  const member = organization?.members.find(
    (organizationMember) => organizationMember.userId === session.user.id,
  );

  if (!organization || !member) {
    return null;
  }

  return {
    session,
    organizations,
    organization,
    organizationId: organization.id,
    role: normalizeAccountType(member.role),
  };
}

export async function getWorkspaceHomePath() {
  const session = await getCurrentSession();
  if (!session) {
    return "/sign-in";
  }

  if (session.user.role === AuthRole.ADMIN) {
    return "/dashboard";
  }

  const organizationContext = await getActiveOrganizationContext(session);
  if (organizationContext) {
    return getAccountTypeHomePath(organizationContext.role);
  }

  const accountType = normalizeAccountType(session.user.accountType);
  return accountType === AccountType.UNKNOWN
    ? "/account-selection"
    : "/waiting-room";
}

export async function requireWorkspaceAccess() {
  const session = await getCurrentSession();
  if (!session) {
    redirect("/sign-in");
  }

  if (
    session.user.role === AuthRole.ADMIN ||
    (await getActiveOrganizationContext(session))
  ) {
    return session;
  }

  redirect(
    normalizeAccountType(session.user.accountType) === AccountType.UNKNOWN
      ? "/account-selection"
      : "/waiting-room",
  );
}

export async function requireDashboardAccess() {
  const session = await getCurrentSession();
  if (!session) {
    redirect("/sign-in");
  }
  if (session.user.role === AuthRole.ADMIN) {
    return session;
  }

  const organizationContext = await getActiveOrganizationContext(session);
  if (!organizationContext) {
    redirect(
      normalizeAccountType(session.user.accountType) === AccountType.UNKNOWN
        ? "/account-selection"
        : "/waiting-room",
    );
  }
  if (!dashboardOrganizationRoles.includes(organizationContext.role)) {
    redirect(getAccountTypeHomePath(organizationContext.role));
  }

  return session;
}

export async function requireOrganizationRoles(
  allowedRoles: AccountType[],
) {
  const session = await getCurrentSession();
  if (!session) {
    redirect("/sign-in");
  }
  if (session.user.role === AuthRole.ADMIN) {
    return session;
  }

  const organizationContext = await getActiveOrganizationContext(session);
  if (!organizationContext) {
    redirect(
      normalizeAccountType(session.user.accountType) === AccountType.UNKNOWN
        ? "/account-selection"
        : "/waiting-room",
    );
  }
  if (dashboardOrganizationRoles.includes(organizationContext.role)) {
    return session;
  }
  if (!allowedRoles.includes(organizationContext.role)) {
    redirect(getAccountTypeHomePath(organizationContext.role));
  }

  return session;
}
