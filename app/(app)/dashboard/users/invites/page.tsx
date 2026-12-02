import { Button } from "@/components/ui/button";
import { DataTableSkeleton } from "@/components/skeletons/dataSkeleton";
import { CreateOrganizationUserDialog } from "@/components/user/OrganizationUserDialogs";
import { UserManagementTable } from "@/components/user/UserManagementTable";
import { listAllUsers } from "@/lib/actions/auth";
import { listOrganizationsForUserManagement } from "@/lib/actions/organization-users";
import {
  getActiveOrganizationContext,
  requireDashboardAccess,
} from "@/lib/auth/access";
import { AuthRole } from "@/typing";
import { ArrowLeft, UserRoundPlus } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

export default async function InviteUsersPage() {
  const session = await requireDashboardAccess();
  const isSystemAdmin = session.user.role === AuthRole.ADMIN;
  const organizationContext = isSystemAdmin
    ? null
    : await getActiveOrganizationContext(session);
  const organizations = isSystemAdmin
    ? await listOrganizationsForUserManagement()
    : [];
  const users = listAllUsers().then((accounts) =>
    isSystemAdmin
      ? accounts
      : accounts.filter((account) => !account.isOrganizationMember),
  );

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-5 rounded-2xl border bg-card p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <Button
            asChild
            variant="ghost"
            size="sm"
            className="-ml-2 h-8 text-muted-foreground"
          >
            <Link href="/dashboard/users">
              <ArrowLeft aria-hidden="true" />
              Back to users
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              Invite users
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {isSystemAdmin
                ? "Choose an organization to add an existing user, or create a new account."
                : `Add existing users to ${organizationContext?.organization.name ?? "your organization"} or create new accounts directly in it.`}
            </p>
          </div>
        </div>
        <div className="flex flex-col gap-2 sm:items-end">
          <div className="flex items-center gap-2 text-sm font-medium text-foreground">
            <UserRoundPlus className="size-4 text-primary" aria-hidden="true" />
            Create a new account
          </div>
          <CreateOrganizationUserDialog
            isSystemAdmin={isSystemAdmin}
            organizations={organizations}
          />
        </div>
      </header>

      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold">Add an existing user</h2>
          <p className="text-sm text-muted-foreground">
            Find an account and choose its organization role from the actions menu.
          </p>
        </div>
        <Suspense fallback={<DataTableSkeleton />}>
          <UserManagementTable
            data={users}
            isSystemAdmin={isSystemAdmin}
            organizations={organizations}
          />
        </Suspense>
      </section>
    </div>
  );
}
