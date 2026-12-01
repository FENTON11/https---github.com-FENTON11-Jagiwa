// types/user.ts
export interface User {
  id: string;
  email: string;
  name?: string;
  emailVerified: boolean;
  image?: string | null;
  createdAt: Date;
  updatedAt: Date;
  role: AuthRole;
  accountType: AccountType;
  organizationRole?: AccountType;
  isOrganizationMember?: boolean;
  canInviteToOrganization?: boolean;
  banned: boolean | null;
  banReason?: string | null;
  banExpires?: Date | null;
}

export enum AuthRole {
  USER = "user",
  ADMIN = "admin",
}

export enum AccountType {
  SHOP_ATTENDANT = "shop_attendant",
  SECURITY = "security",
  FARM_SUPERVISOR = "farm_supervisor",
  MANAGER = "manager",
  OWNER = "owner",
  GAMER = "gamer",
  USER = "user",
  ADMIN = "admin",
  SUPER_ADMIN = "super_admin",
  UNKNOWN = "unknown",
}

export type AccountTypeValue = AccountType;

// Optional: Type for user without sensitive/optional fields
export type SafeUser = Omit<User, "banReason" | "banExpires">;
