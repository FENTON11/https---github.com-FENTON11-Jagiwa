import { UserRole } from "@/typing";

export const dashboardRoles: UserRole[] = [
  UserRole.ADMIN,
  UserRole.MANAGER,
  UserRole.OWNER,
  UserRole.SUPER_ADMIN,
];

export const invitationRoles: UserRole[] = [
  UserRole.SHOP_ATTENDANT,
  UserRole.GAMER,
  UserRole.SECURITY,
];

export function normalizeUserRole(role: unknown): UserRole {
  if (
    typeof role === "string" &&
    Object.values(UserRole).includes(role as UserRole)
  ) {
    return role as UserRole;
  }

  return UserRole.UNKNOWN;
}

export function isPendingUserRole(role: unknown): boolean {
  const normalizedRole = normalizeUserRole(role);
  return (
    normalizedRole === UserRole.UNKNOWN || normalizedRole === UserRole.USER
  );
}

export function getRoleHomePath(role: unknown): string {
  switch (normalizeUserRole(role)) {
    case UserRole.ADMIN:
    case UserRole.MANAGER:
    case UserRole.OWNER:
    case UserRole.SUPER_ADMIN:
      return "/dashboard";
    case UserRole.SHOP_ATTENDANT:
      return "/shop";
    case UserRole.GAMER:
      return "/gaming";
    case UserRole.SECURITY:
      return "/security";
    default:
      return "/waiting-room";
  }
}
