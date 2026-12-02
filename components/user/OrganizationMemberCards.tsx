"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  removeOrganizationMember,
  updateOrganizationMemberRole,
} from "@/lib/actions/organization-users";
import {
  assignableOrganizationRoles,
  isAssignableOrganizationRole,
} from "@/lib/roles";
import { AccountType } from "@/typing";
import { Ellipsis, LoaderCircle, Mail, ShieldCheck, UserRound, UserRoundX } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";

export type OrganizationMemberCardData = {
  id: string;
  userId: string;
  name: string | null;
  email: string;
  image?: string | null;
  role: AccountType;
};

const roleLabels: Record<AccountType, string> = {
  [AccountType.SHOP_ATTENDANT]: "Shop attendant",
  [AccountType.SECURITY]: "Security",
  [AccountType.FARM_SUPERVISOR]: "Farm supervisor",
  [AccountType.MANAGER]: "Manager",
  [AccountType.OWNER]: "Owner",
  [AccountType.GAMER]: "Gamer",
  [AccountType.ADMIN]: "Admin",
  [AccountType.SUPER_ADMIN]: "Super admin",
  [AccountType.USER]: "User",
  [AccountType.UNKNOWN]: "Unknown",
};

export function OrganizationMemberCards({
  members,
  organizationName,
  viewerRole,
}: {
  members: OrganizationMemberCardData[];
  organizationName: string;
  viewerRole: AccountType;
}) {
  const router = useRouter();
  const [editingMember, setEditingMember] =
    useState<OrganizationMemberCardData | null>(null);
  const [removingMember, setRemovingMember] =
    useState<OrganizationMemberCardData | null>(null);
  const [role, setRole] = useState<AccountType>(assignableOrganizationRoles[0]);
  const [isPending, startTransition] = useTransition();
  const canManageMembers =
    viewerRole === AccountType.OWNER || viewerRole === AccountType.MANAGER;

  const editRole = (member: OrganizationMemberCardData) => {
    setRole(
      isAssignableOrganizationRole(member.role)
        ? member.role
        : assignableOrganizationRoles[0],
    );
    setEditingMember(member);
  };

  const saveRole = () => {
    if (!editingMember) return;
    startTransition(async () => {
      try {
        await updateOrganizationMemberRole(editingMember.id, role);
        toast.success(`${editingMember.name || editingMember.email}'s role was updated.`);
        setEditingMember(null);
        router.refresh();
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Unable to update the member role.");
      }
    });
  };

  const removeMember = () => {
    if (!removingMember) return;
    startTransition(async () => {
      try {
        await removeOrganizationMember(removingMember.id);
        toast.success(`${removingMember.name || removingMember.email} was removed from the organization.`);
        setRemovingMember(null);
        router.refresh();
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Unable to remove the member.");
      }
    });
  };

  return (
    <>
      {members.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {members.map((member) => {
            const displayName = member.name?.trim() || member.email.split("@")[0];
            const initials = displayName
              .split(/\s+/)
              .slice(0, 2)
              .map((part) => part[0] ?? "")
              .join("")
              .toUpperCase();
            const isOwner = member.role === AccountType.OWNER;

            return (
              <Card
                key={member.id}
                className="group relative overflow-hidden border-border/70 bg-card shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5"
              >
                <div className="h-1 bg-gradient-to-r from-primary via-primary/70 to-brand-accent/70" />
                <CardHeader className="flex items-center gap-4 space-y-0 pb-4">
                  <Avatar className="size-12 border border-border shadow-sm">
                    <AvatarImage src={member.image ?? undefined} alt={displayName} />
                    <AvatarFallback className="bg-primary/10 font-semibold text-primary">
                      {initials || <UserRound className="size-5" aria-hidden="true" />}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <CardTitle className="truncate text-base">
                      {displayName}
                    </CardTitle>
                    <p className="mt-1 flex items-center gap-1.5 truncate text-sm text-muted-foreground">
                      <Mail className="size-3.5 shrink-0" aria-hidden="true" />
                      <span className="truncate">{member.email}</span>
                    </p>
                  </div>
                  {canManageMembers && !isOwner && (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-8 shrink-0 text-muted-foreground"
                          aria-label={`Manage ${displayName}`}
                        >
                          <Ellipsis className="size-4" aria-hidden="true" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-52">
                        <DropdownMenuLabel>
                          {organizationName}
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onSelect={(event) => {
                          event.preventDefault();
                          editRole(member);
                        }}>
                          <ShieldCheck aria-hidden="true" />
                          Update role
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          variant="destructive"
                          onSelect={(event) => {
                            event.preventDefault();
                            setRemovingMember(member);
                          }}
                        >
                          <UserRoundX aria-hidden="true" />
                          Remove from organization
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </CardHeader>
                <CardContent className="flex items-center justify-between border-t border-border/60 pt-4">
                  <Badge
                    variant={isOwner ? "default" : "secondary"}
                    className="capitalize"
                  >
                    {roleLabels[member.role]}
                  </Badge>
                  {isOwner && (
                    <span className="text-xs font-medium text-muted-foreground">
                      Organization owner
                    </span>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card className="border-dashed bg-card/60 py-12 text-center shadow-none">
          <CardContent className="flex flex-col items-center gap-3">
            <div className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
              <UserRound className="size-6" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-semibold">No other members yet</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Invite teammates to join {organizationName}.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      <Dialog
        open={Boolean(editingMember)}
        onOpenChange={(open) => {
          if (!open && !isPending) setEditingMember(null);
        }}
      >
        <DialogContent className="rounded-2xl border-border/70 bg-card shadow-2xl sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Update member role</DialogTitle>
            <DialogDescription>
              Choose the new role for {editingMember?.name || editingMember?.email} in{" "}
              {organizationName}.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-2">
            <Label htmlFor="member-role">Organization role</Label>
            <Select
              value={role}
              onValueChange={(value) => {
                if (isAssignableOrganizationRole(value)) setRole(value);
              }}
              disabled={isPending}
            >
              <SelectTrigger id="member-role" className="h-11 w-full rounded-lg">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {assignableOrganizationRoles.map((assignableRole) => (
                  <SelectItem key={assignableRole} value={assignableRole}>
                    {roleLabels[assignableRole]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setEditingMember(null)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button onClick={saveRole} disabled={isPending}>
              {isPending ? (
                <>
                  <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
                  Saving...
                </>
              ) : (
                "Save role"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(removingMember)}
        onOpenChange={(open) => {
          if (!open && !isPending) setRemovingMember(null);
        }}
      >
        <DialogContent className="rounded-2xl border-border/70 bg-card shadow-2xl sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Remove from organization?</DialogTitle>
            <DialogDescription>
              {removingMember?.name || removingMember?.email} will lose access to{" "}
              {organizationName}. Their account will not be deleted.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setRemovingMember(null)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={removeMember}
              disabled={isPending}
            >
              {isPending ? (
                <>
                  <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
                  Removing...
                </>
              ) : (
                "Remove member"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
