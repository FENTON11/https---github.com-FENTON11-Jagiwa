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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  addUserToOrganizationAsAdmin,
  createOrganizationUser,
  createOrganizationUserAsAdmin,
  type OrganizationOption,
} from "@/lib/actions/organization-users";
import { inviteUser } from "@/lib/actions/auth";
import { assignableOrganizationRoles } from "@/lib/roles";
import { AccountType } from "@/typing";
import { motion, useReducedMotion } from "framer-motion";
import { LoaderCircle, ShieldCheck, UserRoundPlus } from "lucide-react";
import { useRouter } from "next/navigation";
import { FormEvent, ReactNode, useId, useState, useTransition } from "react";
import { toast } from "sonner";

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

function RoleSelect({
  value,
  onChange,
  disabled,
  id,
}: {
  value: AccountType;
  onChange: (role: AccountType) => void;
  disabled?: boolean;
  id: string;
}) {
  return (
    <Select
      value={value}
      onValueChange={(role) => onChange(role as AccountType)}
      disabled={disabled}
    >
      <SelectTrigger id={id} className="h-11 w-full rounded-lg bg-background">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {assignableOrganizationRoles.map((role) => (
          <SelectItem key={role} value={role}>
            {roleLabels[role]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function OrganizationSelect({
  organizations,
  value,
  onChange,
  disabled,
  id,
}: {
  organizations: OrganizationOption[];
  value: string;
  onChange: (id: string) => void;
  disabled?: boolean;
  id: string;
}) {
  return (
    <Select value={value} onValueChange={onChange} disabled={disabled}>
      <SelectTrigger id={id} className="h-11 w-full rounded-lg bg-background">
        <SelectValue placeholder="Select an organization" />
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

function AnimatedDialogContent({ children }: { children: ReactNode }) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: shouldReduceMotion ? 0.15 : 0.24, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

function DialogHeading({
  icon,
  title,
  description,
}: {
  icon: ReactNode;
  title: string;
  description: string;
}) {
  return (
    <DialogHeader className="relative border-b bg-gradient-to-br from-primary/[0.08] via-card to-brand-accent/[0.08] px-6 pb-6 pt-7 sm:px-8 sm:pt-8">
      <div className="mb-4 flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/15">
        {icon}
      </div>
      <DialogTitle className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
        {title}
      </DialogTitle>
      <DialogDescription className="max-w-md text-sm leading-relaxed text-muted-foreground">
        {description}
      </DialogDescription>
    </DialogHeader>
  );
}

function PendingLabel({ children }: { children: string }) {
  return (
    <>
      <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
      {children}
    </>
  );
}

export function OrganizationAssignmentDialog({
  open,
  onOpenChange,
  userId,
  email,
  isOrganizationMember,
  isSystemAdmin,
  organizations,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userId: string;
  email: string;
  isOrganizationMember: boolean;
  isSystemAdmin: boolean;
  organizations: OrganizationOption[];
}) {
  const router = useRouter();
  const [role, setRole] = useState<AccountType>(assignableOrganizationRoles[0]);
  const [organizationId, setOrganizationId] = useState("");
  const [isPending, startTransition] = useTransition();
  const organizationFieldId = useId();
  const roleFieldId = useId();

  const submit = () => {
    startTransition(async () => {
      try {
        if (isSystemAdmin) {
          await addUserToOrganizationAsAdmin(userId, organizationId, role);
        } else {
          await inviteUser(userId, role);
        }
        toast.success(`${email} ${isOrganizationMember && !isSystemAdmin ? "updated in" : "added to"} the organization.`);
        onOpenChange(false);
        router.refresh();
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Unable to add the user.");
      }
    });
  };

  const title =
    isOrganizationMember && !isSystemAdmin
      ? "Update organization role"
      : "Add user to organization";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl overflow-hidden rounded-2xl border-border/70 bg-card p-0 shadow-2xl">
        <AnimatedDialogContent>
          <DialogHeading
            icon={<ShieldCheck className="size-6" aria-hidden="true" />}
            title={title}
            description={`Choose the role ${email} should have in this organization.`}
          />
          <div className="space-y-5 px-6 py-6 sm:px-8">
            {isSystemAdmin && (
              <div className="space-y-2">
                <Label htmlFor={organizationFieldId}>Organization</Label>
                <OrganizationSelect
                  id={organizationFieldId}
                  organizations={organizations}
                  value={organizationId}
                  onChange={setOrganizationId}
                  disabled={isPending}
                />
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor={roleFieldId}>Organization role</Label>
              <RoleSelect id={roleFieldId} value={role} onChange={setRole} disabled={isPending} />
            </div>
          </div>
          <DialogFooter className="border-t bg-muted/40 px-6 py-4 sm:px-8">
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isPending}
              className="rounded-lg"
            >
              Cancel
            </Button>
            <Button
              onClick={submit}
              disabled={isPending || (isSystemAdmin && !organizationId)}
              className="rounded-lg shadow-sm shadow-primary/15"
            >
              {isPending ? <PendingLabel>Saving...</PendingLabel> : "Save access"}
            </Button>
          </DialogFooter>
        </AnimatedDialogContent>
      </DialogContent>
    </Dialog>
  );
}

export function CreateOrganizationUserDialog({
  isSystemAdmin,
  organizations,
}: {
  isSystemAdmin: boolean;
  organizations: OrganizationOption[];
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [role, setRole] = useState<AccountType>(assignableOrganizationRoles[0]);
  const [organizationId, setOrganizationId] = useState("");
  const [isPending, startTransition] = useTransition();
  const formId = useId();
  const organizationFieldId = `${formId}-organization`;
  const roleFieldId = `${formId}-role`;

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const input = {
      name: String(formData.get("name") ?? ""),
      email: String(formData.get("email") ?? ""),
      password: String(formData.get("password") ?? ""),
    };
    startTransition(async () => {
      try {
        if (isSystemAdmin) {
          await createOrganizationUserAsAdmin(input, organizationId, role);
        } else {
          await createOrganizationUser(input, role);
        }
        toast.success("User created and added to the organization.");
        setOpen(false);
        router.refresh();
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Unable to create the user.");
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Button onClick={() => setOpen(true)} className="rounded-lg shadow-sm shadow-primary/15">
        <UserRoundPlus aria-hidden="true" />
        Create user
      </Button>
      <DialogContent className="max-w-xl overflow-hidden rounded-2xl border-border/70 bg-card p-0 shadow-2xl">
        <AnimatedDialogContent>
          <DialogHeading
            icon={<UserRoundPlus className="size-6" aria-hidden="true" />}
            title="Create organization user"
            description="Create their account and assign their organization role in one step."
          />
          <form onSubmit={submit}>
            <div className="space-y-5 px-6 py-6 sm:px-8">
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor={`${formId}-name`}>Full name</Label>
                  <Input
                    id={`${formId}-name`}
                    name="name"
                    required
                    minLength={2}
                    disabled={isPending}
                    placeholder="e.g. Alex Morgan"
                    className="h-11 rounded-lg bg-background"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor={`${formId}-email`}>Email</Label>
                  <Input
                    id={`${formId}-email`}
                    name="email"
                    type="email"
                    required
                    disabled={isPending}
                    placeholder="name@example.com"
                    className="h-11 rounded-lg bg-background"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor={`${formId}-password`}>Temporary password</Label>
                <Input
                  id={`${formId}-password`}
                  name="password"
                  type="password"
                  required
                  minLength={8}
                  disabled={isPending}
                  placeholder="At least 8 characters"
                  className="h-11 rounded-lg bg-background"
                />
              </div>
              {isSystemAdmin && (
                <div className="space-y-2">
                  <Label htmlFor={organizationFieldId}>Organization</Label>
                  <OrganizationSelect
                    id={organizationFieldId}
                    organizations={organizations}
                    value={organizationId}
                    onChange={setOrganizationId}
                    disabled={isPending}
                  />
                </div>
              )}
              <div className="space-y-2">
                <Label htmlFor={roleFieldId}>Organization role</Label>
                <RoleSelect id={roleFieldId} value={role} onChange={setRole} disabled={isPending} />
              </div>
            </div>
            <DialogFooter className="border-t bg-muted/40 px-6 py-4 sm:px-8">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
                disabled={isPending}
                className="rounded-lg"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isPending || (isSystemAdmin && !organizationId)}
                className="rounded-lg shadow-sm shadow-primary/15"
              >
                {isPending ? <PendingLabel>Creating...</PendingLabel> : "Create user"}
              </Button>
            </DialogFooter>
          </form>
        </AnimatedDialogContent>
      </DialogContent>
    </Dialog>
  );
}
