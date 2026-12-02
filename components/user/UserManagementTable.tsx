"use client";

import { DataTable } from "@/components/datatable/dataTable";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { MoreHorizontal } from "lucide-react";
import { useMemo, useState } from "react";
import { type ColumnDef } from "@tanstack/react-table";
import { columns } from "@/components/user/userColumns";
import { OrganizationAssignmentDialog } from "@/components/user/OrganizationUserDialogs";
import type { OrganizationOption } from "@/lib/actions/organization-users";
import type { User } from "@/typing";
import { toast } from "sonner";

function UserActions({
  user,
  isSystemAdmin,
  organizations,
}: {
  user: User;
  isSystemAdmin: boolean;
  organizations: OrganizationOption[];
}) {
  const [open, setOpen] = useState(false);
  const isSystemUser =
    user.role === "admin" ||
    user.accountType === "admin" ||
    user.accountType === "super_admin";
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0">
            <span className="sr-only">Open menu</span>
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52">
          <DropdownMenuLabel>Actions</DropdownMenuLabel>
          <DropdownMenuItem
            onClick={() => {
              navigator.clipboard.writeText(user.email);
              toast.success("Email copied to clipboard");
            }}
          >
            Copy email
          </DropdownMenuItem>
          {!isSystemUser && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onSelect={(event) => {
                  event.preventDefault();
                  setOpen(true);
                }}
              >
                {user.isOrganizationMember && !isSystemAdmin
                  ? "Update organization role"
                  : "Add to organization"}
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
      {!isSystemUser && (
        <OrganizationAssignmentDialog
          open={open}
          onOpenChange={setOpen}
          userId={user.id}
          email={user.email}
          isOrganizationMember={Boolean(user.isOrganizationMember)}
          isSystemAdmin={isSystemAdmin}
          organizations={organizations}
        />
      )}
    </>
  );
}

export function UserManagementTable({
  data,
  isSystemAdmin,
  organizations,
}: {
  data: Promise<User[]>;
  isSystemAdmin: boolean;
  organizations: OrganizationOption[];
}) {
  const managementColumns = useMemo(
    () =>
      columns.map((column) =>
        column.id === "actions"
          ? {
              ...column,
              cell: ({ row }: { row: { original: User } }) => (
                <UserActions
                  user={row.original}
                  isSystemAdmin={isSystemAdmin}
                  organizations={organizations}
                />
              ),
            }
          : column,
      ) as ColumnDef<User>[],
    [isSystemAdmin, organizations],
  );
  return <DataTable columns={managementColumns} data={data} />;
}
