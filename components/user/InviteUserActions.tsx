"use client";

import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { inviteUser } from "@/lib/actions/auth";
import { invitationRoles } from "@/lib/roles";
import { UserRole } from "@/typing";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";

const roleLabels: Record<UserRole, string> = {
  [UserRole.SHOP_ATTENDANT]: "Shop attendant",
  [UserRole.SECURITY]: "Security",
  [UserRole.MANAGER]: "Manager",
  [UserRole.OWNER]: "Owner",
  [UserRole.GAMER]: "Gamer",
  [UserRole.ADMIN]: "Admin",
  [UserRole.SUPER_ADMIN]: "Super admin",
  [UserRole.UNKNOWN]: "Unknown",
  [UserRole.USER]: "User",
};

export function InviteUserActions({
  userId,
  email,
}: {
  userId: string;
  email: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [pendingRole, setPendingRole] = useState<UserRole | null>(null);

  const invite = (role: UserRole) => {
    setPendingRole(role);
    startTransition(async () => {
      try {
        await inviteUser(userId, role);
        toast.success(`${email} invited as ${roleLabels[role]}.`);
        router.refresh();
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Invite failed.");
      } finally {
        setPendingRole(null);
      }
    });
  };

  return invitationRoles.map((role) => (
    <DropdownMenuItem
      key={role}
      disabled={isPending}
      onSelect={(event) => {
        event.preventDefault();
        invite(role);
      }}
    >
      {isPending && pendingRole === role
        ? `Inviting as ${roleLabels[role]}...`
        : `Invite as ${roleLabels[role]}`}
    </DropdownMenuItem>
  ));
}
