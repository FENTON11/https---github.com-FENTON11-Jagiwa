"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createOrganizationForCurrentUser } from "@/lib/actions/account";
import { Building2 } from "lucide-react";
import { type FormEvent, useTransition } from "react";
import { toast } from "sonner";

export function CreateOrganizationForm() {
  const [isPending, startTransition] = useTransition();

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const name = String(new FormData(form).get("organizationName") ?? "");

    startTransition(async () => {
      try {
        const result = await createOrganizationForCurrentUser(name);
        window.location.assign(result.redirectTo);
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : "Unable to create organization.",
        );
      }
    });
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Input
        name="organizationName"
        placeholder="Organization name"
        aria-label="Organization name"
        minLength={2}
        maxLength={80}
        required
        disabled={isPending}
      />
      <div className="flex justify-end">
        <Button type="submit" disabled={isPending}>
          <Building2 aria-hidden="true" />
          {isPending ? "Creating..." : "Create organization"}
        </Button>
      </div>
    </form>
  );
}
