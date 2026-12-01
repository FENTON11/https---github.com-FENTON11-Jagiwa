"use client";

import { authClient } from "@/lib/auth-client";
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
}: {
  organizations: OrganizationOption[];
  activeOrganizationId: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [selectedId, setSelectedId] = useState(activeOrganizationId);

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
    <select
      aria-label="Active organization"
      className="w-full rounded-md border bg-background px-2 py-2 text-sm"
      value={selectedId}
      disabled={isPending}
      onChange={(event) => changeOrganization(event.target.value)}
    >
      {organizations.map((organization) => (
        <option key={organization.id} value={organization.id}>
          {organization.name}
        </option>
      ))}
    </select>
  );
}
