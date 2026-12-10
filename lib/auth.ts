import { betterAuth } from "better-auth";
import { MongoClient, MongoServerError } from "mongodb";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { nextCookies } from "better-auth/next-js";
import { admin, createAccessControl, organization } from "better-auth/plugins";
import { AccountType, AuthRole } from "@/typing";
import {
  isAssignableOrganizationRole,
  normalizeAccountType,
} from "@/lib/roles";
import { sendPasswordResetEmail } from "@/lib/email";

const client = new MongoClient(process.env.MONGO_URI as string);
export const database = client.db();
const db = database;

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
const memberAccess = authAccess.newRole({
  user: [],
  session: [],
});

const authRoles = {
  [AuthRole.ADMIN]: administratorAccess,
  [AuthRole.USER]: memberAccess,
};

const organizationAccess = createAccessControl({
  organization: ["update", "delete"],
  member: ["create", "update", "delete"],
  invitation: ["create", "cancel"],
  team: ["create", "update", "delete"],
  ac: ["create", "read", "update", "delete"],
} as const);
const ownerOrganizationRole = organizationAccess.newRole({
  organization: ["update", "delete"],
  member: ["create", "update", "delete"],
  invitation: ["create", "cancel"],
  team: [],
  ac: [],
});
const managerOrganizationRole = organizationAccess.newRole({
  organization: ["update"],
  member: ["create", "update", "delete"],
  invitation: ["create", "cancel"],
  team: [],
  ac: [],
});
const staffOrganizationRole = organizationAccess.newRole({
  organization: [],
  member: [],
  invitation: [],
  team: [],
  ac: [],
});

async function claimInitialSystemAdmin(
  userId: string,
  userCount: number,
) {
  const systemSettings = db.collection<{
    _id: string;
    firstUserId: string | null;
  }>("systemSettings");
  let setting;

  try {
    setting = await systemSettings.findOneAndUpdate(
      { _id: "first-system-admin" },
      {
        $setOnInsert: {
          firstUserId: userCount === 0 ? userId : null,
        },
      },
      { upsert: true, returnDocument: "after" },
    );
  } catch (error) {
    if (!(error instanceof MongoServerError) || error.code !== 11000) {
      throw error;
    }
    setting = await systemSettings.findOne({ _id: "first-system-admin" });
  }

  if (!setting) {
    throw new Error("Unable to initialize the system administrator.");
  }

  return setting.firstUserId === userId;
}

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,
  database: mongodbAdapter(db, {
    client,
  }),
  user: {
    additionalFields: {
      accountType: {
        type: "string",
        required: true,
        defaultValue: AccountType.UNKNOWN,
        input: false,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user, endpointContext) => {
          const userCount = endpointContext
            ? await endpointContext.context.internalAdapter.countTotalUsers()
            : await db.collection("user").countDocuments({}, { limit: 1 });
          const isInitialSystemAdmin = await claimInitialSystemAdmin(
            user.id,
            userCount,
          );
          return {
            data: {
              ...user,
              role: isInitialSystemAdmin ? AuthRole.ADMIN : AuthRole.USER,
              accountType: isInitialSystemAdmin
                ? AccountType.SUPER_ADMIN
                : AccountType.UNKNOWN,
            },
          };
        },
      },
    },
  },
  emailAndPassword: {
    enabled: true,
    autoSignIn: true,
    resetPasswordTokenExpiresIn: 60 * 60 * 24,
    sendResetPassword: async ({ user, url }) => {
      await sendPasswordResetEmail(user.email, url);
    },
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
      defaultRole: AuthRole.USER,
      adminRoles: [AuthRole.ADMIN],
      roles: authRoles,
    }),
    organization({
      allowUserToCreateOrganization: (user) =>
        user.accountType === AccountType.UNKNOWN ||
        user.accountType === AccountType.OWNER,
      creatorRole: AccountType.OWNER,
      organizationHooks: {
        beforeAddMember: async ({ member }) => {
          const role = normalizeAccountType(member.role);
          if (role === AccountType.OWNER) {
            const existingOwner = await db.collection("member").findOne({
              organizationId: member.organizationId,
              role: AccountType.OWNER,
            });
            if (existingOwner) {
              throw new Error("An organization can only have its creator as owner.");
            }
            return;
          }
          if (!isAssignableOrganizationRole(role)) {
            throw new Error("This organization role cannot be assigned.");
          }
        },
        beforeUpdateMemberRole: async ({ newRole }) => {
          if (
            !isAssignableOrganizationRole(normalizeAccountType(newRole))
          ) {
            throw new Error("This organization role cannot be assigned.");
          }
        },
      },
      roles: {
        [AccountType.OWNER]: ownerOrganizationRole,
        [AccountType.MANAGER]: managerOrganizationRole,
        [AccountType.SHOP_ATTENDANT]: staffOrganizationRole,
        [AccountType.GAMER]: staffOrganizationRole,
        [AccountType.SECURITY]: staffOrganizationRole,
        [AccountType.FARM_SUPERVISOR]: staffOrganizationRole,
        admin: staffOrganizationRole,
        member: staffOrganizationRole,
      },
    }),
    nextCookies(),
  ],
});
