import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { nextCookies } from "better-auth/next-js";
import { admin, createAccessControl } from "better-auth/plugins";
import { UserRole } from "@/typing";

const client = new MongoClient(process.env.MONGO_URI as string);
const db = client.db();

const authAccess = createAccessControl({
  user: [
    "create",
    "list",
    "set-role",
    "ban",
    "impersonate",
    "delete",
    "set-password",
    "get",
    "update",
  ],
  session: ["list", "revoke", "delete"],
});
const administratorAccess = authAccess.newRole({
  user: [
    "create",
    "list",
    "set-role",
    "ban",
    "impersonate",
    "delete",
    "set-password",
    "get",
    "update",
  ],
  session: ["list", "revoke", "delete"],
});
const managerAccess = authAccess.newRole({
  user: ["list"],
  session: [],
});
const memberAccess = authAccess.newRole({
  user: [],
  session: [],
});

const authRoles = {
  [UserRole.ADMIN]: administratorAccess,
  [UserRole.MANAGER]: managerAccess,
  [UserRole.OWNER]: administratorAccess,
  [UserRole.SUPER_ADMIN]: administratorAccess,
  [UserRole.SHOP_ATTENDANT]: memberAccess,
  [UserRole.SECURITY]: memberAccess,
  [UserRole.GAMER]: memberAccess,
  [UserRole.UNKNOWN]: memberAccess,
  [UserRole.USER]: memberAccess,
};

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,
  database: mongodbAdapter(db, {
    client,
  }),
  emailAndPassword: {
    enabled: true,
    autoSignIn: true,
  },
  socialProviders: {
    github: {
      prompt: "select_account",
      clientId: process.env.GITHUB_CLIENT_ID as string,
      clientSecret: process.env.GITHUB_CLIENT_SECRET as string,
    },
    google: {
      prompt: "select_account",
      clientId: process.env.BETTER_GOOGLE_ID as string,
      clientSecret: process.env.BETTER_GOOGLE_SECRET as string,
    },
  },
  plugins: [
    admin({
      defaultRole: UserRole.UNKNOWN,
      adminRoles: [
        UserRole.ADMIN,
        UserRole.MANAGER,
        UserRole.OWNER,
        UserRole.SUPER_ADMIN,
      ],
      roles: authRoles,
    }),
    nextCookies(),
  ],
});
