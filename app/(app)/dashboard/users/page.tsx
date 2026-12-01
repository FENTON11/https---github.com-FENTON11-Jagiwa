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
          <h1 className="font-semibold">Organization users</h1>
          <p className="text-sm text-muted-foreground">
            Add existing users or create accounts for this organization.
          </p>
        </div>
        {canCreateUsers && (
          <Button asChild>
            <Link href="/dashboard/users/new">Add user</Link>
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
