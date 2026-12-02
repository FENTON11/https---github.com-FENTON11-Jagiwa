"use client";

import { Button } from "@/components/ui/button";
import {
  assignableOrganizationRoles,
  isAssignableOrganizationRole,
} from "@/lib/roles";
import { AccountType } from "@/typing";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { inviteUser } from "@/lib/actions/auth";

const accountTypeLabels: Record<AccountType, string> = {
  [AccountType.SHOP_ATTENDANT]: "Shop attendant",
  [AccountType.SECURITY]: "Security",
  [AccountType.FARM_SUPERVISOR]: "Farm supervisor",
  [AccountType.MANAGER]: "Manager",
  [AccountType.OWNER]: "Owner",
  [AccountType.GAMER]: "Gamer",
  [AccountType.ADMIN]: "Admin",
  [AccountType.SUPER_ADMIN]: "Super admin",
  [AccountType.UNKNOWN]: "Unknown",
  [AccountType.USER]: "User",
};

export function InviteUserActions({
  userId,
  email,
  isOrganizationMember,
  organizationRole,
}: {
  userId: string;
  email: string;
  isOrganizationMember: boolean;
  organizationRole?: AccountType;
}) {
  const router = useRouter();
  const initialRole = isAssignableOrganizationRole(organizationRole)
    ? organizationRole
    : assignableOrganizationRoles[0];
  const [accountType, setAccountType] = useState(initialRole);
  const [isPending, startTransition] = useTransition();

  if (organizationRole === AccountType.OWNER) {
    return (
      <span className="text-sm text-muted-foreground">
        Organization owner
      </span>
    );
  }

  const assignRole = () => {
    startTransition(async () => {
      try {
        await inviteUser(userId, accountType);
        toast.success(
          isOrganizationMember
            ? `${email}'s organization role is now ${accountTypeLabels[accountType]}.`
            : `${email} added as ${accountTypeLabels[accountType]}.`,
        );
        router.refresh();
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Unable to update organization access.");
      }
    });
  };

  return (
    <div className="flex min-w-56 items-center gap-2">
      <select
        aria-label={`Organization role for ${email}`}
        className="h-9 min-w-0 flex-1 rounded-md border border-input bg-background px-2 text-sm"
        value={accountType}
        disabled={isPending}
        onChange={(event) => {
          const nextRole = assignableOrganizationRoles.find(
            (role) => role === event.target.value,
          );
          if (nextRole) {
            setAccountType(nextRole);
          }
        }}
      >
        {assignableOrganizationRoles.map((role) => (
          <option key={role} value={role}>
            {accountTypeLabels[role]}
          </option>
        ))}
      </select>
      <Button
        size="sm"
        disabled={isPending}
        onClick={assignRole}
      >
        {isPending
          ? "Saving..."
          : isOrganizationMember
            ? "Update"
            : "Add"}
      </Button>
    </div>
  );
}
