import { DataTable } from "@/components/datatable/dataTable";
import { DataTableSkeleton } from "@/components/skeletons/dataSkeleton";
import { columns } from "@/components/user/userColumns";
import { listAllUsers } from "@/lib/actions/auth";
import { Button } from "@/components/ui/button";
import {
  getActiveOrganizationContext,
  getCurrentSession,
} from "@/lib/auth/access";
import { dashboardOrganizationRoles } from "@/lib/roles";
import { AuthRole } from "@/typing";
import Link from "next/link";
import { Suspense } from "react";

const Users = async () => {
  const session = await getCurrentSession();
  const organizationContext =
    session && session.user.role !== AuthRole.ADMIN
      ? await getActiveOrganizationContext(session)
      : null;
  const canCreateUsers = Boolean(
    organizationContext &&
      dashboardOrganizationRoles.includes(organizationContext.role),
  );
  const users = listAllUsers();
  return (
    <div className="">
      <div className="mb-8 flex items-center justify-between rounded-md bg-secondary px-4 py-3">
        <div>
          <h1 className="font-semibold">Users</h1>
          <p className="text-sm text-muted-foreground">
            {organizationContext
              ? `Browse database users and add them to ${organizationContext.organization.name} with an organization role.`
              : "Browse all non-system user accounts in the database."}
          </p>
        </div>
        {canCreateUsers && (
          <Button asChild>
            <Link href="/dashboard/users/new">Create account</Link>
          </Button>
        )}
      </div>
      <Suspense fallback={<DataTableSkeleton />}>
        <DataTable columns={columns} data={users} />
      </Suspense>
    </div>
  );
};

export default Users;
