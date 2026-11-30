// types/user.ts
export interface User {
  id: string;
  email: string;
  name?: string;
  emailVerified: boolean;
  image?: string | null;
  createdAt: Date;
  updatedAt: Date;
  role: UserRole;
  banned: boolean | null;
  banReason?: string | null;
  banExpires?: Date | null;
}

export enum UserRole {
  SHOP_ATTENDANT = "shop_attendant",
  SECURITY = "security",
  MANAGER = "manager",
  OWNER = "owner",
  GAMER = "gamer",
  USER = "user",
  ADMIN = "admin",
  SUPER_ADMIN = "super_admin",
  UNKNOWN = "unknown",
}

export type UserRoleType = UserRole;

// Optional: Type for user without sensitive/optional fields
export type SafeUser = Omit<User, "banReason" | "banExpires">;
