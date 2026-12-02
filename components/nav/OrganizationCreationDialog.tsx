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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createOrganizationForCurrentUser } from "@/lib/actions/account";
import { Building2, LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { FormEvent, useState, useTransition } from "react";
import { toast } from "sonner";

export function OrganizationCreationDialog() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [isPending, startTransition] = useTransition();

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    startTransition(async () => {
      try {
        const result = await createOrganizationForCurrentUser(name);
        toast.success(`${name.trim()} was created.`);
        setName("");
        setOpen(false);
        router.replace(result.redirectTo);
        router.refresh();
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Unable to create the organization.",
        );
      }
    });
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!isPending) setOpen(nextOpen);
      }}
    >
      <Button
        variant="outline"
        className="shrink-0 rounded-lg"
        onClick={() => setOpen(true)}
      >
        <Building2 aria-hidden="true" />
        Create organization
      </Button>
      <DialogContent className="rounded-2xl border-border/70 bg-card shadow-2xl sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create another organization</DialogTitle>
          <DialogDescription>
            Add a workspace that you can switch to from the sidebar.
          </DialogDescription>
        </DialogHeader>
        <form className="space-y-5" onSubmit={submit}>
          <div className="space-y-2">
            <Label htmlFor="new-organization-name">Organization name</Label>
            <Input
              id="new-organization-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Business or organization name"
              minLength={2}
              maxLength={80}
              required
              disabled={isPending}
              className="h-11 rounded-lg"
            />
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isPending || name.trim().length < 2}>
              {isPending ? (
                <>
                  <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
                  Creating...
                </>
              ) : (
                "Create organization"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
