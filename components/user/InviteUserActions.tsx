"use client";

import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { inviteUser } from "@/lib/actions/auth";
import { assignableOrganizationRoles } from "@/lib/roles";
import { AccountType } from "@/typing";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";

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
}: {
  userId: string;
  email: string;
  isOrganizationMember: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [pendingAccountType, setPendingAccountType] =
    useState<AccountType | null>(null);

  const invite = (accountType: AccountType) => {
    setPendingAccountType(accountType);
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
        toast.error(error instanceof Error ? error.message : "Invite failed.");
      } finally {
        setPendingAccountType(null);
      }
    });
  };

  return assignableOrganizationRoles.map((accountType) => (
    <DropdownMenuItem
      key={accountType}
      disabled={isPending}
      onSelect={(event) => {
        event.preventDefault();
        invite(accountType);
      }}
    >
      {isPending && pendingAccountType === accountType
        ? `Updating to ${accountTypeLabels[accountType]}...`
        : isOrganizationMember
          ? `Change role to ${accountTypeLabels[accountType]}`
          : `Add as ${accountTypeLabels[accountType]}`}
    </DropdownMenuItem>
  ));
}
