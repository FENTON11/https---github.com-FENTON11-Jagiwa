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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { deleteSecurityGateLogAction } from "@/lib/actions/security-gate";
import type { SecurityGateLogDto } from "@/lib/security/types";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { SecurityDatePicker } from "./SecurityDatePicker";
import { SecurityGateLogEditor } from "./SecurityGateLogEditor";

function formatTime(value: string) {
  return new Intl.DateTimeFormat("en-KE", {
    timeStyle: "short",
    timeZone: "Africa/Nairobi",
  }).format(new Date(value));
}

export function SecurityGateLogsPanel({
  logs,
  organizationId,
  dateKey,
  todayKey,
  onDateChange,
  onLogSaved,
  onLogDeleted,
}: {
  logs: SecurityGateLogDto[];
  organizationId?: string;
  dateKey: string;
  todayKey: string;
  onDateChange: (dateKey: string) => void;
  onLogSaved: (log: SecurityGateLogDto) => void;
  onLogDeleted: (logId: string) => void;
}) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingLog, setEditingLog] = useState<SecurityGateLogDto | null>(null);
  const [logToDelete, setLogToDelete] = useState<SecurityGateLogDto | null>(
    null,
  );
  const [deleting, setDeleting] = useState(false);

  function openCreate() {
    setEditingLog(null);
    setDialogOpen(true);
  }

  function openEdit(log: SecurityGateLogDto) {
    setEditingLog(log);
    setDialogOpen(true);
  }

  async function deleteLog() {
    if (!logToDelete) return;
    setDeleting(true);
    try {
      const result = await deleteSecurityGateLogAction(
        logToDelete.id,
        organizationId,
      );
      if (!result.success) throw new Error(result.error);
      onLogDeleted(result.data.id);
      setLogToDelete(null);
      toast.success("Gate record deleted.");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "The gate record could not be deleted.",
      );
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <Card>
        <CardHeader className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <CardTitle>Gate register</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">
              Log visitors, arrival and leaving times, and items crossing the
              gate.
            </p>
          </div>
          <div className="flex w-full flex-wrap items-end gap-3 sm:w-auto">
            <div className="w-full space-y-2 sm:w-56">
              <p className="text-sm font-medium">Visit date</p>
              <SecurityDatePicker
                dateKey={dateKey}
                todayKey={todayKey}
                onChange={onDateChange}
              />
            </div>
            <Button onClick={openCreate}>
              <Plus aria-hidden="true" />
              Record entry
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {logs.length ? (
            <Table className="min-w-[1180px]">
              <TableHeader>
                <TableRow className="text-xs uppercase text-muted-foreground">
                  <TableHead>Person / ID</TableHead>
                  <TableHead>Purpose / organization</TableHead>
                  <TableHead>Items brought in</TableHead>
                  <TableHead>Items taken out</TableHead>
                  <TableHead>Arrival</TableHead>
                  <TableHead>Leaving</TableHead>
                  <TableHead>Recorded by</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {logs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell>
                      <p className="font-medium">{log.personName}</p>
                      <p className="text-xs text-muted-foreground">
                        {log.nationalId || "No ID recorded"}
                      </p>
                    </TableCell>
                    <TableCell>
                      <p>{log.purpose}</p>
                      {log.organizationOrCompany && (
                        <p className="text-xs text-muted-foreground">
                          {log.organizationOrCompany}
                        </p>
                      )}
                    </TableCell>
                    <TableCell className="max-w-48 whitespace-normal">
                      {log.itemsBrought || "—"}
                    </TableCell>
                    <TableCell className="max-w-48 whitespace-normal">
                      {log.itemsTakenOut || "—"}
                    </TableCell>
                    <TableCell>{formatTime(log.arrivalAt)}</TableCell>
                    <TableCell>
                      {log.leftAt ? formatTime(log.leftAt) : "Still inside"}
                    </TableCell>
                    <TableCell>
                      <p>{log.recordedByName}</p>
                      {log.updatedByName && (
                        <p className="text-xs text-muted-foreground">
                          Edited by {log.updatedByName}
                        </p>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label={`Edit ${log.personName} gate record`}
                          onClick={() => openEdit(log)}
                        >
                          <Pencil aria-hidden="true" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label={`Delete ${log.personName} gate record`}
                          onClick={() => setLogToDelete(log)}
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
              <p className="font-medium">No gate entries for this date</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Use Record entry when a visitor or delivery arrives.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      <SecurityGateLogEditor
        key={`${editingLog?.id ?? "new"}-${dateKey}-${dialogOpen}`}
        open={dialogOpen}
        log={editingLog}
        dateKey={dateKey}
        todayKey={todayKey}
        organizationId={organizationId}
        onOpenChange={setDialogOpen}
        onLogSaved={onLogSaved}
      />

      <Dialog
        open={Boolean(logToDelete)}
        onOpenChange={(open) => {
          if (!open && !deleting) setLogToDelete(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete gate record?</DialogTitle>
            <DialogDescription>
              The visit record for {logToDelete?.personName} will be permanently
              removed.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={deleting}
              onClick={() => setLogToDelete(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={deleting}
              onClick={() => void deleteLog()}
            >
              {deleting ? "Deleting..." : "Delete record"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
