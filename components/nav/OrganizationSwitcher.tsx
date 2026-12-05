"use client";

import { CreateOrganizationForm } from "@/components/auth/CreateOrganizationForm";
import {
  Dialog,
  DialogContent,
  DialogDescription,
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
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { Building2, Check, ChevronDown, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";

type OrganizationOption = {
  id: string;
  name: string;
};

export function OrganizationSwitcher({
  organizations,
  activeOrganizationId,
  canCreateOrganization,
}: {
  organizations: OrganizationOption[];
  activeOrganizationId: string;
  canCreateOrganization: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const activeOrganization = organizations.find(
    (organization) => organization.id === activeOrganizationId,
  );

  const changeOrganization = (organizationId: string) => {
    startTransition(async () => {
      try {
        const { error } = await authClient.organization.setActive({
          organizationId,
        });
        if (error) {
          throw new Error(error.message || "Unable to switch organization.");
        }
        router.replace("/workspace");
        router.refresh();
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : "Unable to switch organization.",
        );
      }
    });
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="outline"
            className="w-full justify-between px-2"
            disabled={isPending}
            aria-label="Select active organization"
          >
            <span className="flex min-w-0 items-center gap-2">
              <Building2 className="size-4 shrink-0" aria-hidden="true" />
              <span className="truncate">
                {activeOrganization?.name ?? "Organization"}
              </span>
            </span>
            <ChevronDown className="size-4 shrink-0" aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-64">
          <DropdownMenuLabel>Organizations</DropdownMenuLabel>
          {organizations.map((organization) => (
            <DropdownMenuItem
              key={organization.id}
              disabled={isPending || organization.id === activeOrganizationId}
              onSelect={() => changeOrganization(organization.id)}
            >
              <span className="truncate">{organization.name}</span>
              {organization.id === activeOrganizationId && (
                <Check className="ml-auto size-4" aria-hidden="true" />
              )}
            </DropdownMenuItem>
          ))}
          {canCreateOrganization && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onSelect={() => setIsCreateDialogOpen(true)}
              >
                <Plus className="size-4" aria-hidden="true" />
                Create organization
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      {canCreateOrganization && (
        <Dialog
          open={isCreateDialogOpen}
          onOpenChange={setIsCreateDialogOpen}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create an organization</DialogTitle>
              <DialogDescription>
                Create another organization and switch to its workspace.
              </DialogDescription>
            </DialogHeader>
            <CreateOrganizationForm />
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
