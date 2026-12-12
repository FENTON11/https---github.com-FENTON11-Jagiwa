import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { DataTableSkeleton } from "@/components/skeletons/dataSkeleton";
import { OrganizationMemberActions } from "@/components/user/OrganizationMemberActions";
import { UserManagementTable } from "@/components/user/UserManagementTable";
import { listAllUsers } from "@/lib/actions/auth";
import { listOrganizationsForUserManagement } from "@/lib/actions/organization-users";
import {
  getActiveOrganizationContext,
  requireDashboardAccess,
} from "@/lib/auth/access";
import { dashboardOrganizationRoles, normalizeAccountType } from "@/lib/roles";
import { AccountType, AuthRole } from "@/typing";
import { ArrowRight, Mail, UsersRound } from "lucide-react";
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

  const members = organizationContext.organization.members;
  const currentUserId = session.user.id;
  const canManageRoles = dashboardOrganizationRoles.includes(
    organizationContext.role,
  );
  const canRemoveMembers = organizationContext.role === AccountType.OWNER;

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
        <Button asChild className="shrink-0 rounded-lg">
          <Link href="/dashboard/users/invites">
            <Mail aria-hidden="true" />
            Invite users
            <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
      </header>

      {members.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {members.map((member) => {
            const displayName =
              member.user.name?.trim() || member.user.email.split("@")[0];
            const initials = displayName.slice(0, 2).toUpperCase();
            const role = normalizeAccountType(member.role);
            const roleLabel =
              role === AccountType.SHOP_ATTENDANT
                ? "Shop attendant"
                : role === AccountType.FARM_SUPERVISOR
                  ? "Farm supervisor"
                  : role.replaceAll("_", " ");
            const isCurrentUser = member.userId === currentUserId;

            return (
              <Card
                key={member.id}
                className="overflow-hidden border-border/70 bg-card transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5"
              >
                <CardHeader className="flex items-center gap-4 space-y-0">
                  <Avatar className="size-12 border border-border shadow-sm">
                    <AvatarImage
                      src={member.user.image ?? undefined}
                      alt={displayName}
                    />
                    <AvatarFallback className="bg-primary/10 font-semibold text-primary">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <CardTitle className="truncate text-base">
                      {displayName}
                    </CardTitle>
                    <p className="mt-1 flex items-center gap-1.5 truncate text-sm text-muted-foreground">
                      <Mail className="size-3.5 shrink-0" aria-hidden="true" />
                      <span className="truncate">{member.user.email}</span>
                    </p>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <Badge
                      variant={role === AccountType.OWNER ? "default" : "secondary"}
                      className="capitalize"
                    >
                      {roleLabel}
                    </Badge>
                    {isCurrentUser && (
                      <span className="text-xs font-medium text-muted-foreground">
                        You
                      </span>
                    )}
                  </div>
                  <OrganizationMemberActions
                    userId={member.userId}
                    email={member.user.email}
                    role={role}
                    canUpdateRole={
                      canManageRoles &&
                      !isCurrentUser &&
                      role !== AccountType.OWNER
                    }
                    canRemove={
                      canRemoveMembers &&
                      !isCurrentUser &&
                      role !== AccountType.OWNER
                    }
                  />
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card className="border-dashed bg-card/60 py-12 text-center shadow-none">
          <CardContent className="flex flex-col items-center gap-3">
            <div className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
              <UsersRound className="size-6" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-semibold">No organization members yet</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Invite people to give them access to this organization.
              </p>
            </div>
            <Button asChild className="mt-2 rounded-lg">
              <Link href="/dashboard/users/invites">
                Invite users
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default Users;
