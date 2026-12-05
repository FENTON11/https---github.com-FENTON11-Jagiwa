import "server-only";

import { database } from "@/lib/auth";
import {
  getActiveOrganizationContext,
  getCurrentSession,
} from "@/lib/auth/access";
import { AccountType, AuthRole } from "@/typing";
import type { SecurityAccess } from "./types";

const securityRoles = [
  AccountType.SECURITY,
  AccountType.MANAGER,
  AccountType.OWNER,
];

export async function getSecurityAccess(
  requestedOrganizationId?: string,
): Promise<SecurityAccess | null> {
  const session = await getCurrentSession();
  if (!session) return null;

  if (session.user.role === AuthRole.ADMIN) {
    if (!requestedOrganizationId) return null;
    const organization = await database
      .collection<{ id: string; name: string }>("organization")
      .findOne(
        { id: requestedOrganizationId },
        { projection: { id: 1, name: 1 } },
      );
    if (!organization) return null;

    return {
      organizationId: organization.id,
      organizationName: organization.name,
      user: {
        id: session.user.id,
        name: session.user.name || session.user.email,
        email: session.user.email,
        role: AccountType.ADMIN,
      },
    };
  }

  const context = await getActiveOrganizationContext(session);
  if (
    !context ||
    !securityRoles.includes(context.role) ||
    (requestedOrganizationId &&
      requestedOrganizationId !== context.organizationId)
  ) {
    return null;
  }

  return {
    organizationId: context.organizationId,
    organizationName: context.organization.name,
    user: {
      id: session.user.id,
      name: session.user.name || session.user.email,
      email: session.user.email,
      role: context.role,
    },
  };
}
