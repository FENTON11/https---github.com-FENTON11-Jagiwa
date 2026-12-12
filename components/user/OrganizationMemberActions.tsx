"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { inviteUser } from "@/lib/actions/auth";
import { removeOrganizationMember } from "@/lib/actions/organization-users";
import {
  assignableOrganizationRoles,
  isAssignableOrganizationRole,
} from "@/lib/roles";
import { AccountType } from "@/typing";
import { LoaderCircle, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { toast } from "sonner";

function getRoleLabel(role: AccountType) {
  return role
    .toLowerCase()
    .split("_")
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(" ");
}

export function OrganizationMemberActions({
  userId,
  email,
  role,
  canUpdateRole,
  canRemove,
}: {
  userId: string;
  email: string;
  role: AccountType;
  canUpdateRole: boolean;
  canRemove: boolean;
}) {
  const router = useRouter();
  const [selectedRole, setSelectedRole] = useState(role);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    setSelectedRole(role);
  }, [role]);

  const saveRole = () => {
    startTransition(async () => {
      try {
        await inviteUser(userId, selectedRole);
        toast.success(`${email}'s organization role was updated.`);
        router.refresh();
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Unable to update the role.",
        );
      }
    });
  };

  const removeMember = () => {
    startTransition(async () => {
      try {
        await removeOrganizationMember(userId);
        toast.success(`${email} was removed from the organization.`);
        setIsConfirmOpen(false);
        router.refresh();
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : "Unable to remove the organization member.",
        );
      }
    });
  };

  if (!canUpdateRole && !canRemove) {
    return null;
  }

  return (
    <>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        {canUpdateRole && (
          <div className="flex min-w-0 flex-1 gap-2">
            <Select
              value={selectedRole}
              onValueChange={(value) => {
                if (isAssignableOrganizationRole(value)) {
                  setSelectedRole(value);
                }
              }}
              disabled={isPending}
            >
              <SelectTrigger
                className="min-w-0 flex-1 rounded-lg bg-background"
                aria-label={`Role for ${email}`}
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {assignableOrganizationRoles.map((assignableRole) => (
                  <SelectItem key={assignableRole} value={assignableRole}>
                    {getRoleLabel(assignableRole)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              type="button"
              variant="outline"
              className="rounded-lg"
              disabled={isPending || selectedRole === role}
              onClick={saveRole}
            >
              {isPending ? (
                <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                "Save role"
              )}
            </Button>
          </div>
        )}
        {canRemove && (
          <Button
            type="button"
            variant="destructive"
            className="rounded-lg"
            disabled={isPending}
            onClick={() => setIsConfirmOpen(true)}
          >
            <Trash2 aria-hidden="true" />
            Remove
          </Button>
        )}
      </div>

      {canRemove && (
        <Dialog open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Remove member from organization?</DialogTitle>
              <DialogDescription>
                {email} will lose access to this organization and its
                workspace. This action cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={isPending}
                onClick={() => setIsConfirmOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                disabled={isPending}
                onClick={removeMember}
              >
                {isPending ? (
                  <>
                    <LoaderCircle
                      className="size-4 animate-spin"
                      aria-hidden="true"
                    />
                    Removing...
                  </>
                ) : (
                  "Remove member"
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
