"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  createOrganizationForCurrentUser,
  selectAccountType,
} from "@/lib/actions/account";
import { AccountType } from "@/typing";
import { Building2, UserRound, Users } from "lucide-react";
import { type FormEvent, useState, useTransition } from "react";
import { toast } from "sonner";

export function AccountSelection({ name }: { name: string }) {
  const [isPending, startTransition] = useTransition();
  const [pendingAction, setPendingAction] = useState<
    "personal" | "organization" | null
  >(null);
  const [organizationName, setOrganizationName] = useState("");

  const chooseAccountType = (accountType: AccountType) => {
    setPendingAction("personal");
    startTransition(async () => {
      try {
        const result = await selectAccountType(accountType);
        window.location.assign(result.redirectTo);
      } catch (error) {
        setPendingAction(null);
        toast.error(
          error instanceof Error ? error.message : "Unable to update account.",
        );
      }
    });
  };

  const createOrganization = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPendingAction("organization");
    startTransition(async () => {
      try {
        const result =
          await createOrganizationForCurrentUser(organizationName);
        window.location.assign(result.redirectTo);
      } catch (error) {
        setPendingAction(null);
        toast.error(
          error instanceof Error
            ? error.message
            : "Unable to create organization.",
        );
      }
    });
  };

  return (
    <section className="w-full max-w-4xl">
      <div className="mb-8 text-center">
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.18em] text-brand-accent">
          Set up your account
        </p>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          {name ? `What brings you here, ${name}?` : "Choose your account type"}
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-muted-foreground">
          Pick how you&apos;ll use Jagiwa. Team roles such as manager, security,
          and shop attendant are assigned by a team owner or manager.
        </p>
      </div>

      <div className="mx-auto grid max-w-3xl gap-5 md:grid-cols-2">
        <Card className="border-border shadow-lg">
          <CardHeader>
            <UserRound className="mb-2 h-8 w-8 text-primary" />
            <CardTitle>Personal account</CardTitle>
            <CardDescription>
              Continue as a user and join a team when you receive an invitation.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              className="w-full"
              disabled={isPending}
              onClick={() => chooseAccountType(AccountType.USER)}
            >
              {pendingAction === "personal" ? "Continuing..." : "Choose personal"}
            </Button>
          </CardContent>
        </Card>

        <Card className="border-border shadow-lg">
          <CardHeader>
            <Building2 className="mb-2 h-8 w-8 text-primary" />
            <CardTitle>Create an organization</CardTitle>
            <CardDescription>
              Start your own business workspace and become its owner.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form className="space-y-3" onSubmit={createOrganization}>
              <Input
                value={organizationName}
                onChange={(event) => setOrganizationName(event.target.value)}
                placeholder="Business or organization name"
                aria-label="Business or organization name"
                maxLength={80}
                minLength={2}
                required
                disabled={isPending}
              />
              <Button className="w-full" type="submit" disabled={isPending}>
                <Users className="h-4 w-4" />
                {pendingAction === "organization"
                  ? "Creating..."
                  : "Create organization"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
