"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createOrganizationUser } from "@/lib/actions/organization-users";
import {
  assignableOrganizationRoles,
  normalizeAccountType,
} from "@/lib/roles";
import { AccountType } from "@/typing";
import Link from "next/link";
import { type FormEvent, useState, useTransition } from "react";
import { toast } from "sonner";

const roleLabels: Record<AccountType, string> = {
  [AccountType.SHOP_ATTENDANT]: "Shop attendant",
  [AccountType.GAMER]: "Gamer",
  [AccountType.SECURITY]: "Security",
  [AccountType.FARM_SUPERVISOR]: "Farm supervisor",
  [AccountType.MANAGER]: "Manager",
  [AccountType.OWNER]: "Owner",
  [AccountType.ADMIN]: "Admin",
  [AccountType.SUPER_ADMIN]: "Super admin",
  [AccountType.USER]: "User",
  [AccountType.UNKNOWN]: "Unknown",
};

export function CreateOrganizationUserForm() {
  const [accountType, setAccountType] = useState<AccountType>(
    assignableOrganizationRoles[0],
  );
  const [isPending, startTransition] = useTransition();

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const input = {
      name: String(formData.get("name") ?? ""),
      email: String(formData.get("email") ?? ""),
      password: String(formData.get("password") ?? ""),
    };

    startTransition(async () => {
      try {
        await createOrganizationUser(input, accountType);
        toast.success("User created and added to your organization.");
        window.location.assign("/dashboard/users");
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Unable to create user.",
        );
      }
    });
  };

  return (
    <form onSubmit={onSubmit} className="w-full max-w-xl space-y-5">
      <label className="block space-y-2 text-sm font-medium">
        User name
        <Input name="name" minLength={2} maxLength={80} required />
      </label>
      <label className="block space-y-2 text-sm font-medium">
        Email
        <Input name="email" type="email" autoComplete="email" required />
      </label>
      <label className="block space-y-2 text-sm font-medium">
        Temporary password
        <Input
          name="password"
          type="password"
          minLength={8}
          autoComplete="new-password"
          required
        />
      </label>
      <label className="block space-y-2 text-sm font-medium">
        Organization role
        <select
          className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
          value={accountType}
          onChange={(event) =>
            setAccountType(normalizeAccountType(event.target.value))
          }
          disabled={isPending}
        >
          {assignableOrganizationRoles.map((role) => (
            <option key={role} value={role}>
              {roleLabels[role]}
            </option>
          ))}
        </select>
      </label>
      <p className="text-sm text-muted-foreground">
        This creates login credentials and adds the user to the active
        organization immediately.
      </p>
      <div className="flex gap-3">
        <Button type="submit" disabled={isPending}>
          {isPending ? "Creating..." : "Create user"}
        </Button>
        <Button type="button" variant="outline" asChild disabled={isPending}>
          <Link href="/dashboard/users">Cancel</Link>
        </Button>
      </div>
    </form>
  );
}
