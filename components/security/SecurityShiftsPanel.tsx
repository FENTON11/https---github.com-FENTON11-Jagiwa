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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  deleteSecurityShiftAction,
  saveSecurityShiftAttendanceAction,
} from "@/lib/actions/security-shifts";
import type {
  SecurityOfficerDto,
  SecurityShiftDto,
} from "@/lib/security/types";
import { CalendarClock, Pencil, Plus, Trash2, UserCheck, UserX } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { SecurityDatePicker } from "./SecurityDatePicker";
import { SecurityShiftAttendanceEditor } from "./SecurityShiftAttendanceEditor";
import { SecurityShiftEditor } from "./SecurityShiftEditor";

const statusLabels: Record<SecurityShiftDto["attendance"], string> = {
  upcoming: "Upcoming",
  awaiting: "Awaiting attendance",
  present: "On shift",
  absent: "Absent",
  complete: "Complete",
};

function formatTime(value: string) {
  return new Intl.DateTimeFormat("en-KE", {
    timeStyle: "short",
    timeZone: "Africa/Nairobi",
  }).format(new Date(value));
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-KE", {
    dateStyle: "medium",
    timeZone: "Africa/Nairobi",
  }).format(new Date(value));
}

function dateKeyInNairobi(value: string) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Nairobi",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date(value));
  return `${parts.find((part) => part.type === "year")?.value}-${parts.find((part) => part.type === "month")?.value}-${parts.find((part) => part.type === "day")?.value}`;
}

function statusClass(status: SecurityShiftDto["attendance"]) {
  switch (status) {
    case "present":
      return "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400";
    case "complete":
      return "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-400";
    case "absent":
      return "border-destructive/30 bg-destructive/10 text-destructive";
    case "awaiting":
      return "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400";
    default:
      return "";
  }
}

export function SecurityShiftsPanel({
  shifts,
  officers,
  organizationId,
  dateKey,
  todayKey,
  onDateChange,
  onShiftSaved,
  onShiftDeleted,
}: {
  shifts: SecurityShiftDto[];
  officers: SecurityOfficerDto[];
  organizationId?: string;
  dateKey: string;
  todayKey: string;
  onDateChange: (dateKey: string) => void;
  onShiftSaved: (shift: SecurityShiftDto) => void;
  onShiftDeleted: (shiftId: string) => void;
}) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingShift, setEditingShift] = useState<SecurityShiftDto | null>(null);
  const [attendanceShift, setAttendanceShift] =
    useState<SecurityShiftDto | null>(null);
  const [shiftToDelete, setShiftToDelete] = useState<SecurityShiftDto | null>(
    null,
  );
  const [deleting, setDeleting] = useState(false);
  const [markingAbsentId, setMarkingAbsentId] = useState<string | null>(null);

  function openCreate() {
    setEditingShift(null);
    setDialogOpen(true);
  }

  function openEdit(shift: SecurityShiftDto) {
    setEditingShift(shift);
    setDialogOpen(true);
  }

  async function markAbsent(shift: SecurityShiftDto) {
    setMarkingAbsentId(shift.id);
    try {
      const result = await saveSecurityShiftAttendanceAction(
        shift.id,
        "absent",
        undefined,
        undefined,
        organizationId,
      );
      if (!result.success) throw new Error(result.error);
      onShiftSaved(result.data);
      toast.success(`${shift.officerName} marked absent.`);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Attendance could not be saved.",
      );
    } finally {
      setMarkingAbsentId(null);
    }
  }

  async function deleteShift() {
    if (!shiftToDelete) return;
    setDeleting(true);
    try {
      const result = await deleteSecurityShiftAction(
        shiftToDelete.id,
        organizationId,
      );
      if (!result.success) throw new Error(result.error);
      onShiftDeleted(result.data.id);
      setShiftToDelete(null);
      toast.success("Shift deleted.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "The shift could not be deleted.",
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
            <CardTitle>Shift schedule & attendance</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">
              Assign officers to custom daily shifts and record their attendance.
            </p>
          </div>
          <div className="flex w-full flex-wrap items-end gap-3 sm:w-auto">
            <div className="w-full space-y-2 sm:w-56">
              <p className="text-sm font-medium">Schedule date</p>
              <SecurityDatePicker
                dateKey={dateKey}
                todayKey={todayKey}
                allowFuture
                onChange={onDateChange}
              />
            </div>
            <Button onClick={openCreate} disabled={!officers.length}>
              <Plus aria-hidden="true" />
              Assign shift
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {!officers.length ? (
            <div className="rounded-xl border border-dashed px-6 py-12 text-center">
              <CalendarClock
                className="mx-auto size-8 text-muted-foreground"
                aria-hidden="true"
              />
              <p className="mt-3 font-medium">Add security personnel first</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Shifts are assigned to officers in the personnel roster.
              </p>
            </div>
          ) : shifts.length ? (
            <Table className="min-w-[1000px]">
              <TableHeader>
                <TableRow className="text-xs uppercase text-muted-foreground">
                  <TableHead>Officer</TableHead>
                  <TableHead>Shift date</TableHead>
                  <TableHead>Scheduled hours</TableHead>
                  <TableHead>Actual hours</TableHead>
                  <TableHead>Attendance</TableHead>
                  <TableHead>Assigned by</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {shifts.map((shift) => {
                  const canEdit =
                    shift.attendance === "upcoming" ||
                    shift.attendance === "awaiting";
                  const ended = new Date(shift.endsAt).getTime() < Date.now();
                  const canRecordAttendance =
                    shift.attendance !== "upcoming" && shift.dateKey <= todayKey;
                  return (
                    <TableRow key={shift.id}>
                      <TableCell>
                        <p className="font-medium">{shift.officerName}</p>
                        <p className="text-xs text-muted-foreground">
                          ID {shift.officerNationalId}
                        </p>
                      </TableCell>
                      <TableCell>{formatDate(shift.dateKey)}</TableCell>
                      <TableCell>
                        {formatTime(shift.startsAt)} – {formatTime(shift.endsAt)}
                        {shift.dateKey !== dateKeyInNairobi(shift.endsAt) && (
                          <span className="ml-1 text-xs text-muted-foreground">
                            next day
                          </span>
                        )}
                      </TableCell>
                      <TableCell>
                        {shift.actualArrivalAt ? (
                          <>
                            {formatTime(shift.actualArrivalAt)} –{" "}
                            {shift.actualLeavingAt
                              ? formatTime(shift.actualLeavingAt)
                              : "On duty"}
                          </>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={statusClass(shift.attendance)}
                        >
                          {statusLabels[shift.attendance]}
                        </Badge>
                      </TableCell>
                      <TableCell>{shift.assignedByName}</TableCell>
                      <TableCell>
                        <div className="flex justify-end gap-1">
                          {canRecordAttendance && (
                            <>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="gap-1"
                                onClick={() => setAttendanceShift(shift)}
                              >
                                <UserCheck
                                  className="size-4"
                                  aria-hidden="true"
                                />
                                {shift.actualArrivalAt ? "Edit times" : "Present"}
                              </Button>
                              {ended &&
                                !shift.actualArrivalAt &&
                                !shift.attendanceRecorded && (
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  aria-label={`Mark ${shift.officerName} absent`}
                                  disabled={markingAbsentId === shift.id}
                                  onClick={() => void markAbsent(shift)}
                                >
                                  <UserX aria-hidden="true" />
                                </Button>
                              )}
                            </>
                          )}
                          {canEdit && (
                            <>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                aria-label={`Edit ${shift.officerName} shift`}
                                onClick={() => openEdit(shift)}
                              >
                                <Pencil aria-hidden="true" />
                              </Button>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                aria-label={`Delete ${shift.officerName} shift`}
                                onClick={() => setShiftToDelete(shift)}
                              >
                                <Trash2 aria-hidden="true" />
                              </Button>
                            </>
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
              <CalendarClock
                className="mx-auto size-8 text-muted-foreground"
                aria-hidden="true"
              />
              <p className="mt-3 font-medium">No shifts scheduled</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Assign officers to shifts for this date.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      <SecurityShiftEditor
        key={`${editingShift?.id ?? "new"}-${dateKey}-${dialogOpen}`}
        open={dialogOpen}
        shift={editingShift}
        dateKey={dateKey}
        officers={officers}
        organizationId={organizationId}
        onOpenChange={setDialogOpen}
        onShiftSaved={onShiftSaved}
      />
      {attendanceShift && (
        <SecurityShiftAttendanceEditor
          key={attendanceShift.id}
          shift={attendanceShift}
          todayKey={todayKey}
          organizationId={organizationId}
          onOpenChange={(open) => {
            if (!open) setAttendanceShift(null);
          }}
          onShiftSaved={onShiftSaved}
        />
      )}
      <Dialog
        open={Boolean(shiftToDelete)}
        onOpenChange={(open) => {
          if (!open && !deleting) setShiftToDelete(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete scheduled shift?</DialogTitle>
            <DialogDescription>
              The shift assigned to {shiftToDelete?.officerName} will be
              permanently removed. Shifts with recorded attendance cannot be
              deleted.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={deleting}
              onClick={() => setShiftToDelete(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={deleting}
              onClick={() => void deleteShift()}
            >
              {deleting ? "Deleting..." : "Delete shift"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
