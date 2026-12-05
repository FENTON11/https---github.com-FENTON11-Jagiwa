"use client";

import { Badge } from "@/components/ui/badge";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  createFarmRequestAction,
  deleteFarmRequestAction,
  reviewFarmRequestAction,
  updateFarmRequestAction,
} from "@/lib/actions/farm";
import type {
  FarmAccess,
  FarmRequestCategory,
  FarmRequestDto,
  FarmRequestStatus,
} from "@/lib/farm/types";
import { AccountType } from "@/typing";
import { Check, ClipboardList, Pencil, Plus, Trash2, X } from "lucide-react";
import { FormEvent, useState } from "react";
import { toast } from "sonner";

const requestCategories: FarmRequestCategory[] = [
  "Tool",
  "Fertilizer",
  "Seed",
  "Other",
];

function isRequestCategory(value: string): value is FarmRequestCategory {
  return requestCategories.some((category) => category === value);
}

function formatRequestDate(value: string) {
  return new Intl.DateTimeFormat("en-KE", {
    dateStyle: "medium",
    timeZone: "Africa/Nairobi",
  }).format(new Date(value));
}

function statusVariant(status: FarmRequestStatus) {
  if (status === "approved") return "default";
  if (status === "declined") return "destructive";
  return "secondary";
}

export function FarmRequestsPanel({
  requests,
  organizationId,
  user,
  onRequestSaved,
  onRequestDeleted,
}: {
  requests: FarmRequestDto[];
  organizationId?: string;
  user: FarmAccess["user"];
  onRequestSaved: (request: FarmRequestDto) => void;
  onRequestDeleted: (requestId: string) => void;
}) {
  const canReview =
    user.role === AccountType.OWNER ||
    user.role === AccountType.MANAGER ||
    user.role === AccountType.ADMIN ||
    user.role === AccountType.SUPER_ADMIN;
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingRequest, setEditingRequest] = useState<FarmRequestDto | null>(
    null,
  );
  const [requestToDelete, setRequestToDelete] =
    useState<FarmRequestDto | null>(null);
  const [category, setCategory] =
    useState<FarmRequestCategory>("Fertilizer");
  const [errorMessage, setErrorMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [pendingRequestId, setPendingRequestId] = useState<string | null>(null);

  function openCreateDialog() {
    setEditingRequest(null);
    setCategory("Fertilizer");
    setErrorMessage("");
    setDialogOpen(true);
  }

  function openEditDialog(request: FarmRequestDto) {
    setEditingRequest(request);
    setCategory(request.category);
    setErrorMessage("");
    setDialogOpen(true);
  }

  async function saveRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setErrorMessage("");
    const formData = new FormData(event.currentTarget);
    const input = {
      category,
      itemName: String(formData.get("itemName") ?? ""),
      quantity: Number(formData.get("quantity")),
      unit: String(formData.get("unit") ?? ""),
      notes: String(formData.get("notes") ?? ""),
    };

    try {
      const result = editingRequest
        ? await updateFarmRequestAction(
            editingRequest.id,
            input,
            organizationId,
          )
        : await createFarmRequestAction(input, organizationId);
      if (!result.success) throw new Error(result.error);
      onRequestSaved(result.data);
      setDialogOpen(false);
      toast.success(
        editingRequest ? "Supply request updated." : "Supply request submitted.",
      );
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "The request could not be saved.";
      setErrorMessage(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  }

  async function deleteRequest() {
    if (!requestToDelete) return;
    setDeleting(true);
    try {
      const result = await deleteFarmRequestAction(
        requestToDelete.id,
        organizationId,
      );
      if (!result.success) throw new Error(result.error);
      onRequestDeleted(result.data.id);
      setRequestToDelete(null);
      toast.success("Pending request cancelled.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "The request could not be cancelled.",
      );
    } finally {
      setDeleting(false);
    }
  }

  async function reviewRequest(
    request: FarmRequestDto,
    status: Extract<FarmRequestStatus, "approved" | "declined">,
  ) {
    setPendingRequestId(request.id);
    try {
      const result = await reviewFarmRequestAction(
        request.id,
        status,
        organizationId,
      );
      if (!result.success) throw new Error(result.error);
      onRequestSaved(result.data);
      toast.success(status === "approved" ? "Request approved." : "Request declined.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "The request could not be reviewed.",
      );
    } finally {
      setPendingRequestId(null);
    }
  }

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4">
          <div>
            <CardTitle>Farm supply requests</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">
              Request tools and supplies, then follow approval status here.
            </p>
          </div>
          <Button onClick={openCreateDialog}>
            <Plus aria-hidden="true" />
            New request
          </Button>
        </CardHeader>
        <CardContent>
          {requests.length ? (
            <Table className="min-w-[900px]">
              <TableHeader>
                <TableRow className="text-xs uppercase text-muted-foreground">
                  <TableHead>Item</TableHead>
                  <TableHead>Quantity</TableHead>
                  <TableHead>Reason / notes</TableHead>
                  <TableHead>Requested by</TableHead>
                  <TableHead>Requested</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {requests.map((request) => {
                  const isPending = request.status === "pending";
                  const canEdit =
                    isPending && request.requestedById === user.id;
                  const canCancel =
                    isPending &&
                    (request.requestedById === user.id || canReview);
                  return (
                    <TableRow key={request.id}>
                      <TableCell>
                        <div className="font-medium">{request.itemName}</div>
                        <div className="text-xs text-muted-foreground">
                          {request.category}
                        </div>
                      </TableCell>
                      <TableCell>
                        {request.quantity} {request.unit}
                      </TableCell>
                      <TableCell className="max-w-56 whitespace-normal">
                        {request.notes || "—"}
                      </TableCell>
                      <TableCell>{request.requestedByName}</TableCell>
                      <TableCell>{formatRequestDate(request.createdAt)}</TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <Badge variant={statusVariant(request.status)}>
                            {request.status}
                          </Badge>
                          {request.reviewedByName && (
                            <p className="text-xs text-muted-foreground">
                              By {request.reviewedByName}
                            </p>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex justify-end gap-1">
                          {canEdit && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              aria-label={`Edit ${request.itemName} request`}
                              onClick={() => openEditDialog(request)}
                            >
                              <Pencil aria-hidden="true" />
                            </Button>
                          )}
                          {canReview && isPending && (
                            <>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                aria-label={`Approve ${request.itemName} request`}
                                disabled={pendingRequestId !== null}
                                onClick={() =>
                                  void reviewRequest(request, "approved")
                                }
                              >
                                <Check
                                  className="text-emerald-600 dark:text-emerald-400"
                                  aria-hidden="true"
                                />
                              </Button>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                aria-label={`Decline ${request.itemName} request`}
                                disabled={pendingRequestId !== null}
                                onClick={() =>
                                  void reviewRequest(request, "declined")
                                }
                              >
                                <X
                                  className="text-destructive"
                                  aria-hidden="true"
                                />
                              </Button>
                            </>
                          )}
                          {canCancel && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              aria-label={`Cancel ${request.itemName} request`}
                              onClick={() => setRequestToDelete(request)}
                            >
                              <Trash2 aria-hidden="true" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          ) : (
            <div className="rounded-xl border border-dashed px-6 py-12 text-center">
              <ClipboardList
                className="mx-auto size-8 text-muted-foreground"
                aria-hidden="true"
              />
              <p className="mt-3 font-medium">No supply requests yet</p>
              <p className="mt-1 text-sm text-muted-foreground">
                New requests for fertilizer, seeds, or tools will appear here.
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
              {editingRequest ? "Edit supply request" : "Request farm supplies"}
            </DialogTitle>
            <DialogDescription>
              Submitted requests are sent to the organization owner or manager
              for approval.
            </DialogDescription>
          </DialogHeader>
          <form
            id="farm-request-form"
            key={editingRequest?.id ?? "new-request"}
            onSubmit={saveRequest}
            className="space-y-4"
          >
            <div className="space-y-2">
              <Label htmlFor="farm-request-category">Request type</Label>
              <Select
                value={category}
                onValueChange={(value) => {
                  if (isRequestCategory(value)) setCategory(value);
                }}
              >
                <SelectTrigger id="farm-request-category">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {requestCategories.map((item) => (
                    <SelectItem key={item} value={item}>
                      {item}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="farm-request-item">Item name</Label>
              <Input
                id="farm-request-item"
                name="itemName"
                minLength={2}
                maxLength={100}
                defaultValue={editingRequest?.itemName}
                placeholder="e.g. NPK fertilizer"
                required
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="farm-request-quantity">Quantity</Label>
                <Input
                  id="farm-request-quantity"
                  name="quantity"
                  type="number"
                  min={1}
                  max={1_000_000}
                  step={1}
                  defaultValue={editingRequest?.quantity ?? 1}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="farm-request-unit">Unit</Label>
                <Input
                  id="farm-request-unit"
                  name="unit"
                  maxLength={30}
                  defaultValue={editingRequest?.unit ?? "bags"}
                  placeholder="bags, pieces, litres"
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="farm-request-notes">Reason or notes</Label>
              <Input
                id="farm-request-notes"
                name="notes"
                maxLength={500}
                defaultValue={editingRequest?.notes}
                placeholder="What is this needed for?"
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
              form="farm-request-form"
              disabled={saving}
            >
              {saving
                ? "Saving..."
                : editingRequest
                  ? "Save changes"
                  : "Submit request"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(requestToDelete)}
        onOpenChange={(open) => {
          if (!open && !deleting) setRequestToDelete(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel supply request?</DialogTitle>
            <DialogDescription>
              {requestToDelete?.itemName} will be removed from the pending
              requests list.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              disabled={deleting}
              onClick={() => setRequestToDelete(null)}
            >
              Keep request
            </Button>
            <Button
              variant="destructive"
              disabled={deleting}
              onClick={() => void deleteRequest()}
            >
              {deleting ? "Cancelling..." : "Cancel request"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
