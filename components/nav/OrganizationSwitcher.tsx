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
import {
  Building2,
  Check,
  ChevronDown,
  LoaderCircle,
  Plus,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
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
  const [switchingOrganization, setSwitchingOrganization] =
    useState<OrganizationOption | null>(null);
  const activeOrganization = organizations.find(
    (organization) => organization.id === activeOrganizationId,
  );

  useEffect(() => {
    if (switchingOrganization?.id === activeOrganizationId) {
      setSwitchingOrganization(null);
    }
  }, [activeOrganizationId, switchingOrganization?.id]);

  const changeOrganization = (organization: OrganizationOption) => {
    setSwitchingOrganization(organization);
    startTransition(async () => {
      try {
        const { error } = await authClient.organization.setActive({
          organizationId: organization.id,
        });
        if (error) {
          throw new Error(error.message || "Unable to switch organization.");
        }
        router.replace("/workspace");
        router.refresh();
      } catch (error) {
        setSwitchingOrganization(null);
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
            disabled={isPending || switchingOrganization !== null}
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
              disabled={
                isPending ||
                switchingOrganization !== null ||
                organization.id === activeOrganizationId
              }
              onSelect={() => changeOrganization(organization)}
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

      {switchingOrganization && (
        <div
          className="fixed inset-0 z-[100] flex min-h-screen items-center justify-center bg-background/85 px-4 backdrop-blur-sm"
          role="status"
          aria-live="polite"
          aria-label={`Switching to ${switchingOrganization.name}`}
        >
          <div className="w-full max-w-sm rounded-2xl border border-border bg-card p-8 text-center text-card-foreground shadow-2xl">
            <div className="mx-auto mb-5 flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
              <LoaderCircle
                className="size-7 animate-spin"
                aria-hidden="true"
              />
            </div>
            <h2 className="text-lg font-semibold text-foreground">
              Switching organization
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              We&apos;re opening{" "}
              <span className="font-medium text-foreground">
                {switchingOrganization.name}
              </span>
              . Your workspace will be ready in a moment.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
