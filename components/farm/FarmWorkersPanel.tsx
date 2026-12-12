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
  createFarmWorkerAction,
  deleteFarmWorkerAction,
  updateFarmWorkerAction,
} from "@/lib/actions/farm";
import type { FarmWorkerDto } from "@/lib/farm/types";
import { Pencil, Plus, Trash2, UsersRound } from "lucide-react";
import { FormEvent, useState } from "react";
import { toast } from "sonner";

type FarmWorkersPanelProps = {
  workers: FarmWorkerDto[];
  organizationId?: string;
  onWorkerSaved: (worker: FarmWorkerDto) => void;
  onWorkerDeleted: (workerId: string) => void;
};

export function FarmWorkersPanel({
  workers,
  organizationId,
  onWorkerSaved,
  onWorkerDeleted,
}: FarmWorkersPanelProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingWorker, setEditingWorker] = useState<FarmWorkerDto | null>(null);
  const [workerToDelete, setWorkerToDelete] = useState<FarmWorkerDto | null>(
    null,
  );
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  function openCreateDialog() {
    setEditingWorker(null);
    setErrorMessage("");
    setDialogOpen(true);
  }

  function openEditDialog(worker: FarmWorkerDto) {
    setEditingWorker(worker);
    setErrorMessage("");
    setDialogOpen(true);
  }

  async function saveWorker(event: FormEvent<HTMLFormElement>) {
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
      const result = editingWorker
        ? await updateFarmWorkerAction(
            editingWorker.id,
            input,
            organizationId,
          )
        : await createFarmWorkerAction(input, organizationId);
      if (!result.success) throw new Error(result.error);
      onWorkerSaved(result.data);
      setDialogOpen(false);
      toast.success(
        editingWorker ? "Farm worker updated." : "Farm worker added.",
      );
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "The worker could not be saved.";
      setErrorMessage(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  }

  async function deleteWorker() {
    if (!workerToDelete) return;
    setDeleting(true);
    try {
      const result = await deleteFarmWorkerAction(
        workerToDelete.id,
        organizationId,
      );
      if (!result.success) throw new Error(result.error);
      onWorkerDeleted(result.data.id);
      setWorkerToDelete(null);
      toast.success(`${workerToDelete.name} removed from the roster.`);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "The worker could not be removed.",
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
            <CardTitle>Farm worker roster</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">
              Keep worker names and national ID numbers up to date.
            </p>
          </div>
          <Button onClick={openCreateDialog}>
            <Plus aria-hidden="true" />
            Add worker
          </Button>
        </CardHeader>
        <CardContent>
          {workers.length ? (
            <Table className="min-w-[620px]">
              <TableHeader>
                <TableRow className="text-xs uppercase text-muted-foreground">
                  <TableHead>Worker name</TableHead>
                  <TableHead>National ID number</TableHead>
                  <TableHead>Phone number</TableHead>
                  <TableHead>Added</TableHead>
                  <TableHead className="w-28 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {workers.map((worker) => (
                  <TableRow key={worker.id}>
                    <TableCell className="font-medium">{worker.name}</TableCell>
                    <TableCell>{worker.nationalId}</TableCell>
                    <TableCell>{worker.phone || "—"}</TableCell>
                    <TableCell>
                      {new Intl.DateTimeFormat("en-KE", {
                        dateStyle: "medium",
                        timeZone: "Africa/Nairobi",
                      }).format(new Date(worker.createdAt))}
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label={`Edit ${worker.name}`}
                          onClick={() => openEditDialog(worker)}
                        >
                          <Pencil aria-hidden="true" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label={`Remove ${worker.name}`}
                          onClick={() => setWorkerToDelete(worker)}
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
              <UsersRound
                className="mx-auto size-8 text-muted-foreground"
                aria-hidden="true"
              />
              <p className="mt-3 font-medium">No farm workers yet</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Add workers to start recording daily attendance.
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
              {editingWorker ? "Edit farm worker" : "Add farm worker"}
            </DialogTitle>
            <DialogDescription>
              Record the worker’s name, national ID number, and phone number.
            </DialogDescription>
          </DialogHeader>
          <form
            key={editingWorker?.id ?? "new-worker"}
            id="farm-worker-form"
            onSubmit={saveWorker}
            className="space-y-4"
          >
            <div className="space-y-2">
              <Label htmlFor="farm-worker-name">Full name</Label>
              <Input
                id="farm-worker-name"
                name="name"
                minLength={2}
                maxLength={100}
                defaultValue={editingWorker?.name}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="farm-worker-phone">Phone number</Label>
              <Input
                id="farm-worker-phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                maxLength={25}
                placeholder="e.g. +254 712 345 678"
                defaultValue={editingWorker?.phone || "+254"}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="farm-worker-national-id">
                National ID number
              </Label>
              <Input
                id="farm-worker-national-id"
                name="nationalId"
                minLength={3}
                maxLength={30}
                defaultValue={editingWorker?.nationalId}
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
              form="farm-worker-form"
              disabled={saving}
            >
              {saving ? "Saving..." : "Save worker"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(workerToDelete)}
        onOpenChange={(open) => {
          if (!open && !deleting) setWorkerToDelete(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Remove farm worker?</DialogTitle>
            <DialogDescription>
              {workerToDelete?.name} will be removed from the active roster.
              Existing attendance history will remain.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              disabled={deleting}
              onClick={() => setWorkerToDelete(null)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              disabled={deleting}
              onClick={() => void deleteWorker()}
            >
              {deleting ? "Removing..." : "Remove worker"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
