"use client";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useRouter } from "next/navigation";
import { useState } from "react";

type OrganizationOption = { id: string; name: string };

export function SecurityOrganizationPicker({
  organizations,
  selectedOrganizationId,
}: {
  organizations: OrganizationOption[];
  selectedOrganizationId?: string;
}) {
  const router = useRouter();
  const [organizationId, setOrganizationId] = useState(
    selectedOrganizationId ?? "",
  );

  return (
    <section className="mx-auto mt-5 flex max-w-[1500px] flex-wrap items-end justify-between gap-4 rounded-xl border bg-card p-4">
      <div>
        <h1 className="font-semibold">Security organization</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Select an organization to manage its gate log and security shifts.
        </p>
      </div>
      {organizations.length ? (
        <div className="flex w-full flex-wrap items-end gap-2 sm:w-auto">
          <div className="min-w-56 space-y-2">
            <Label htmlFor="security-organization">Organization</Label>
            <Select value={organizationId} onValueChange={setOrganizationId}>
              <SelectTrigger id="security-organization">
                <SelectValue placeholder="Choose an organization" />
              </SelectTrigger>
              <SelectContent>
                {organizations.map((organization) => (
                  <SelectItem key={organization.id} value={organization.id}>
                    {organization.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button
            type="button"
            disabled={!organizationId}
            onClick={() =>
              router.push(
                `/security?organizationId=${encodeURIComponent(organizationId)}`,
              )
            }
          >
            Open security
          </Button>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">
          No organizations are available.
        </p>
      )}
    </section>
  );
}
