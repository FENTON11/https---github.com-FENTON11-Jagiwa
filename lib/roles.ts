import { AccountType } from "@/typing";

export const dashboardAccountTypes: AccountType[] = [
  AccountType.ADMIN,
  AccountType.MANAGER,
  AccountType.OWNER,
  AccountType.SUPER_ADMIN,
];

export const invitationAccountTypes = [
  AccountType.SHOP_ATTENDANT,
  AccountType.GAMER,
  AccountType.SECURITY,
  AccountType.FARM_SUPERVISOR,
] as const;

export const assignableOrganizationRoles = [
  ...invitationAccountTypes,
  AccountType.MANAGER,
] as const;
export type AssignableOrganizationRole =
  (typeof assignableOrganizationRoles)[number];

export function isAssignableOrganizationRole(
  value: unknown,
): value is AssignableOrganizationRole {
  return assignableOrganizationRoles.some((role) => role === value);
}

export const dashboardOrganizationRoles: AccountType[] = [
  AccountType.OWNER,
  AccountType.MANAGER,
];

export function normalizeAccountType(
  accountType: unknown,
  legacyRole?: unknown,
): AccountType {
  if (
    typeof accountType === "string" &&
    Object.values(AccountType).includes(accountType as AccountType)
  ) {
    return accountType as AccountType;
  }

  if (
    typeof legacyRole === "string" &&
    Object.values(AccountType).includes(legacyRole as AccountType)
  ) {
    return legacyRole as AccountType;
  }

  return AccountType.UNKNOWN;
}

export function isPendingAccountType(accountType: unknown): boolean {
  const normalizedRole = normalizeAccountType(accountType);
  return (
    normalizedRole === AccountType.UNKNOWN ||
    normalizedRole === AccountType.USER
  );
}

export function getAccountTypeHomePath(accountType: unknown): string {
  switch (normalizeAccountType(accountType)) {
    case AccountType.ADMIN:
    case AccountType.MANAGER:
    case AccountType.OWNER:
    case AccountType.SUPER_ADMIN:
      return "/dashboard";
    case AccountType.SHOP_ATTENDANT:
      return "/shop";
    case AccountType.GAMER:
      return "/gaming";
    case AccountType.SECURITY:
      return "/security";
    case AccountType.FARM_SUPERVISOR:
      return "/farm";
    case AccountType.UNKNOWN:
      return "/account-selection";
    default:
      return "/waiting-room";
  }
}
