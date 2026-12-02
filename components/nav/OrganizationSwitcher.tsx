"use client";

import { authClient } from "@/lib/auth-client";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
}: {
  organizations: OrganizationOption[];
  activeOrganizationId: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [selectedId, setSelectedId] = useState(activeOrganizationId);

  useEffect(() => {
    setSelectedId(activeOrganizationId);
  }, [activeOrganizationId]);

  const changeOrganization = (organizationId: string) => {
    setSelectedId(organizationId);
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
        setSelectedId(activeOrganizationId);
        toast.error(
          error instanceof Error
            ? error.message
            : "Unable to switch organization.",
        );
      }
    });
  };

  return (
    <Select
      value={selectedId}
      disabled={isPending}
      onValueChange={changeOrganization}
    >
      <SelectTrigger
        aria-label="Active organization"
        className="h-9 w-full rounded-lg bg-background"
      >
        <SelectValue placeholder="Select organization" />
      </SelectTrigger>
      <SelectContent>
        {organizations.map((organization) => (
          <SelectItem key={organization.id} value={organization.id}>
            {organization.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
