"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  createSecurityOfficerAction,
  deleteSecurityOfficerAction,
  updateSecurityOfficerAction,
} from "@/lib/actions/security-officers";
import type { SecurityOfficerDto } from "@/lib/security/types";
import { Pencil, Plus, Shield, Trash2 } from "lucide-react";
import { FormEvent, useState } from "react";
import { toast } from "sonner";

export function SecurityPersonnelPanel({
  officers,
  organizationId,
  onOfficerSaved,
  onOfficerDeleted,
}: {
  officers: SecurityOfficerDto[];
  organizationId?: string;
  onOfficerSaved: (officer: SecurityOfficerDto) => void;
  onOfficerDeleted: (officerId: string) => void;
}) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingOfficer, setEditingOfficer] =
    useState<SecurityOfficerDto | null>(null);
  const [officerToDelete, setOfficerToDelete] =
    useState<SecurityOfficerDto | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  function openCreate() {
    setEditingOfficer(null);
    setErrorMessage("");
    setDialogOpen(true);
  }

  function openEdit(officer: SecurityOfficerDto) {
    setEditingOfficer(officer);
    setErrorMessage("");
    setDialogOpen(true);
  }

  async function saveOfficer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setErrorMessage("");
    const formData = new FormData(event.currentTarget);
    const input = {
      name: String(formData.get("name") ?? ""),
      nationalId: String(formData.get("nationalId") ?? ""),
      phone: String(formData.get("phone") ?? ""),
    };
    try {
      const result = editingOfficer
        ? await updateSecurityOfficerAction(
            editingOfficer.id,
            input,
            organizationId,
          )
        : await createSecurityOfficerAction(input, organizationId);
      if (!result.success) throw new Error(result.error);
      onOfficerSaved(result.data);
      setDialogOpen(false);
      toast.success(
        editingOfficer ? "Security officer updated." : "Security officer added.",
      );
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "The officer could not be saved.";
      setErrorMessage(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  }

  async function deleteOfficer() {
    if (!officerToDelete) return;
    setDeleting(true);
    try {
      const result = await deleteSecurityOfficerAction(
        officerToDelete.id,
        organizationId,
      );
      if (!result.success) throw new Error(result.error);
      onOfficerDeleted(result.data.id);
      setOfficerToDelete(null);
      toast.success("Security officer removed.");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "The security officer could not be removed.",
      );
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4">
          <div>
            <CardTitle>Security personnel</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">
              Maintain a separate roster of officers for shift assignments.
            </p>
          </div>
          <Button onClick={openCreate}>
            <Plus aria-hidden="true" />
            Add officer
          </Button>
        </CardHeader>
        <CardContent>
          {officers.length ? (
            <Table className="min-w-[620px]">
              <TableHeader>
                <TableRow className="text-xs uppercase text-muted-foreground">
                  <TableHead>Officer</TableHead>
                  <TableHead>National ID</TableHead>
                  <TableHead>Phone number</TableHead>
                  <TableHead>Added</TableHead>
                  <TableHead className="w-28 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {officers.map((officer) => (
                  <TableRow key={officer.id}>
                    <TableCell className="font-medium">{officer.name}</TableCell>
                    <TableCell>{officer.nationalId}</TableCell>
                    <TableCell>{officer.phone || "—"}</TableCell>
                    <TableCell>
                      {new Intl.DateTimeFormat("en-KE", {
                        dateStyle: "medium",
                        timeZone: "Africa/Nairobi",
                      }).format(new Date(officer.createdAt))}
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label={`Edit ${officer.name}`}
                          onClick={() => openEdit(officer)}
                        >
                          <Pencil aria-hidden="true" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label={`Remove ${officer.name}`}
                          onClick={() => setOfficerToDelete(officer)}
                        >
                          <Trash2 aria-hidden="true" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="rounded-xl border border-dashed px-6 py-12 text-center">
              <Shield
                className="mx-auto size-8 text-muted-foreground"
                aria-hidden="true"
              />
              <p className="mt-3 font-medium">No security personnel yet</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Add officers before assigning shifts.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) setErrorMessage("");
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingOfficer ? "Edit security officer" : "Add security officer"}
            </DialogTitle>
            <DialogDescription>
              Officer records are specific to this organization.
            </DialogDescription>
          </DialogHeader>
          <form
            id="security-officer-form"
            key={editingOfficer?.id ?? "new-officer"}
            onSubmit={saveOfficer}
            className="space-y-4"
          >
            <div className="space-y-2">
              <Label htmlFor="security-officer-name">Full name</Label>
              <Input
                id="security-officer-name"
                name="name"
                minLength={2}
                maxLength={100}
                defaultValue={editingOfficer?.name}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="security-officer-phone">Phone number</Label>
              <Input
                id="security-officer-phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                maxLength={25}
                placeholder="e.g. +254 712 345 678"
                defaultValue={editingOfficer?.phone || "+254"}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="security-officer-id">National ID number</Label>
              <Input
                id="security-officer-id"
                name="nationalId"
                minLength={3}
                maxLength={30}
                defaultValue={editingOfficer?.nationalId}
                required
              />
            </div>
            {errorMessage && (
              <p role="alert" className="text-sm text-destructive">
                {errorMessage}
              </p>
            )}
          </form>
          <DialogFooter>
            <Button
              type="submit"
              form="security-officer-form"
              disabled={saving}
            >
              {saving ? "Saving..." : "Save officer"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(officerToDelete)}
        onOpenChange={(open) => {
          if (!open && !deleting) setOfficerToDelete(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Remove security officer?</DialogTitle>
            <DialogDescription>
              {officerToDelete?.name} will be removed from the roster. Existing
              gate and shift records remain unchanged.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={deleting}
              onClick={() => setOfficerToDelete(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={deleting}
              onClick={() => void deleteOfficer()}
            >
              {deleting ? "Removing..." : "Remove officer"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
