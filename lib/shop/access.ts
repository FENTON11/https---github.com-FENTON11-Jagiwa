import "server-only";

import { database } from "@/lib/auth";
import {
  getActiveOrganizationContext,
  getCurrentSession,
} from "@/lib/auth/access";
import { AccountType, AuthRole } from "@/typing";
import type { ShopAccess } from "./types";

const shopRoles = [
  AccountType.SHOP_ATTENDANT,
  AccountType.MANAGER,
  AccountType.OWNER,
];

export async function getShopAccess(
  requestedOrganizationId?: string,
): Promise<ShopAccess | null> {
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
      attendant: {
        id: session.user.id,
        name: session.user.name || session.user.email,
        email: session.user.email,
        role: AccountType.ADMIN,
      },
    };
  }

  const organizationContext = await getActiveOrganizationContext(session);
  if (
    !organizationContext ||
    !shopRoles.includes(organizationContext.role) ||
    (requestedOrganizationId &&
      requestedOrganizationId !== organizationContext.organizationId)
  ) {
    return null;
  }

  return {
    organizationId: organizationContext.organizationId,
    organizationName: organizationContext.organization.name,
    attendant: {
      id: session.user.id,
      name: session.user.name || session.user.email,
      email: session.user.email,
      role: organizationContext.role,
    },
  };
}
