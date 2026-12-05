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
import {
  saveSecurityShiftAttendanceAction,
} from "@/lib/actions/security-shifts";
import type { SecurityShiftDto } from "@/lib/security/types";
import { useState } from "react";
import { toast } from "sonner";
import { SecurityTimePicker } from "./SecurityTimePicker";

const timePattern = /^(?:[01]\d|2[0-3]):[0-5]\d$/;

export function SecurityShiftAttendanceEditor({
  shift,
  todayKey,
  organizationId,
  onOpenChange,
  onShiftSaved,
}: {
  shift: SecurityShiftDto | null;
  todayKey: string;
  organizationId?: string;
  onOpenChange: (open: boolean) => void;
  onShiftSaved: (shift: SecurityShiftDto) => void;
}) {
  const [arrivalTime, setArrivalTime] = useState(() =>
    shift?.actualArrivalAt
      ? formatTime(shift.actualArrivalAt)
      : shift?.dateKey === todayKey &&
          new Date(shift.endsAt).getTime() > Date.now()
        ? getCurrentTime()
        : "",
  );
  const [leavingTime, setLeavingTime] = useState(() =>
    shift?.actualLeavingAt ? formatTime(shift.actualLeavingAt) : "",
  );
  const [saving, setSaving] = useState(false);
  const isHistoricalShift = Boolean(
    shift && new Date(shift.endsAt).getTime() < Date.now(),
  );
  const isValidArrival = timePattern.test(arrivalTime);
  const isValidLeaving = timePattern.test(leavingTime);

  async function saveAttendance() {
    if (!shift) return;
    if (!isValidArrival || (isHistoricalShift && !isValidLeaving)) {
      toast.error(
        isHistoricalShift
          ? "Choose valid arrival and leaving times."
          : "Choose a valid arrival time.",
      );
      return;
    }
    setSaving(true);
    try {
      const result = await saveSecurityShiftAttendanceAction(
        shift.id,
        "present",
        arrivalTime,
        leavingTime || undefined,
        organizationId,
      );
      if (!result.success) throw new Error(result.error);
      onShiftSaved(result.data);
      onOpenChange(false);
      toast.success("Shift attendance saved.");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Shift attendance could not be saved.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog
      open={Boolean(shift)}
      onOpenChange={(open) => {
        if (!saving) onOpenChange(open);
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Record attendance</DialogTitle>
          <DialogDescription>
            {shift?.officerName} · Enter actual arrival and leaving times. A
            leaving time is optional for an active shift.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 sm:grid-cols-2">
          <SecurityTimePicker
            id="security-actual-arrival"
            label="Actual arrival"
            value={arrivalTime}
            onChange={setArrivalTime}
          />
          <SecurityTimePicker
            id="security-actual-leaving"
            label={`Actual leaving${isHistoricalShift ? " (required)" : ""}`}
            value={leavingTime}
            onChange={setLeavingTime}
          />
        </div>
        {isHistoricalShift && (
          <p className="text-xs text-muted-foreground">
            Past shift records require both arrival and leaving times.
          </p>
        )}
        {shift?.actualLeavingAt && (
          <Button
            type="button"
            variant="link"
            size="sm"
            className="h-auto p-0"
            onClick={() => setLeavingTime("")}
          >
            Clear leaving time
          </Button>
        )}
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            disabled={saving}
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            type="button"
            disabled={
              saving ||
              !isValidArrival ||
              (isHistoricalShift && !isValidLeaving)
            }
            onClick={() => void saveAttendance()}
          >
            {saving ? "Saving..." : "Save attendance"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function formatTime(value: string) {
  return new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: "Africa/Nairobi",
  }).format(new Date(value));
}

function getCurrentTime() {
  return formatTime(new Date().toISOString());
}
