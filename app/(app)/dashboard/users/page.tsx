import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataTableSkeleton } from "@/components/skeletons/dataSkeleton";
import { OrganizationCreationDialog } from "@/components/nav/OrganizationCreationDialog";
import { OrganizationMemberCards } from "@/components/user/OrganizationMemberCards";
import { UserManagementTable } from "@/components/user/UserManagementTable";
import { listAllUsers } from "@/lib/actions/auth";
import { listOrganizationsForUserManagement } from "@/lib/actions/organization-users";
import {
  getActiveOrganizationContext,
  requireDashboardAccess,
} from "@/lib/auth/access";
import { normalizeAccountType } from "@/lib/roles";
import { AccountType, AuthRole } from "@/typing";
import { ArrowRight, Mail } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

const Users = async () => {
  const session = await requireDashboardAccess();
  const isSystemAdmin = session.user.role === AuthRole.ADMIN;
  const organizationContext = isSystemAdmin
    ? null
    : await getActiveOrganizationContext(session);

  if (isSystemAdmin) {
    const organizations = await listOrganizationsForUserManagement();
    return (
      <div className="space-y-6">
        <header className="flex flex-col gap-4 rounded-2xl border bg-card p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <h1 className="text-2xl font-semibold tracking-tight">Users</h1>
            <p className="text-sm text-muted-foreground">
              Browse accounts and manage organization access.
            </p>
          </div>
          <Button asChild className="rounded-lg">
            <Link href="/dashboard/users/invites">
              Invite or create users
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </header>
        <Suspense fallback={<DataTableSkeleton />}>
          <UserManagementTable
            data={listAllUsers()}
            isSystemAdmin
            organizations={organizations}
          />
        </Suspense>
      </div>
    );
  }

  if (!organizationContext) {
    redirect("/dashboard");
  }

  const members = organizationContext.organization.members
    .filter((member) => member.userId !== session.user.id)
    .map((member) => ({
      id: member.id,
      userId: member.userId,
      name: member.user.name,
      email: member.user.email,
      image: member.user.image,
      role: normalizeAccountType(member.role),
    }));
  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-5 rounded-2xl border bg-card p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-semibold tracking-tight">
              {organizationContext.organization.name} users
            </h1>
            <Badge variant="secondary" className="rounded-full">
              {members.length} {members.length === 1 ? "member" : "members"}
            </Badge>
          </div>
          <p className="max-w-2xl text-sm text-muted-foreground">
            People who belong to your organization and the roles they have.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {organizationContext.role === AccountType.OWNER && (
            <OrganizationCreationDialog />
          )}
          <Button asChild className="shrink-0 rounded-lg">
            <Link href="/dashboard/users/invites">
              <Mail aria-hidden="true" />
              Invite users
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </header>

      <OrganizationMemberCards
        members={members}
        organizationName={organizationContext.organization.name}
        viewerRole={organizationContext.role}
      />
    </div>
  );
};

export default Users;
