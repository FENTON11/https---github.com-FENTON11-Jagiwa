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
import type { FarmAttendanceDto, FarmWorkerDto } from "@/lib/farm/types";
import { saveFarmAttendanceAction } from "@/lib/actions/farm";
import { FormEvent, useState } from "react";
import { toast } from "sonner";
import { FarmTimePicker } from "./FarmTimePicker";

const timePattern = /^(?:[01]\d|2[0-3]):[0-5]\d$/;

function formatTimeInput(value: string) {
  return new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: "Africa/Nairobi",
  }).format(new Date(value));
}

function getCurrentTime() {
  return formatTimeInput(new Date().toISOString());
}

export function FarmAttendanceEditor({
  worker,
  record,
  dateKey,
  todayKey,
  organizationId,
  onOpenChange,
  onAttendanceSaved,
}: {
  worker: Pick<FarmWorkerDto, "id" | "name" | "nationalId"> | null;
  record?: FarmAttendanceDto;
  dateKey: string;
  todayKey: string;
  organizationId?: string;
  onOpenChange: (open: boolean) => void;
  onAttendanceSaved: (record: FarmAttendanceDto) => void;
}) {
  const [checkInTime, setCheckInTime] = useState(() =>
    record?.checkedInAt
      ? formatTimeInput(record.checkedInAt)
      : dateKey === todayKey
        ? getCurrentTime()
        : "",
  );
  const [checkOutTime, setCheckOutTime] = useState(() =>
    record?.checkedOutAt ? formatTimeInput(record.checkedOutAt) : "",
  );
  const [saving, setSaving] = useState(false);

  const isHistoricalDate = dateKey < todayKey;
  const hasValidCheckIn = timePattern.test(checkInTime);
  const hasValidCheckOut = timePattern.test(checkOutTime);
  const dateLabel = new Intl.DateTimeFormat("en-KE", {
    dateStyle: "full",
    timeZone: "Africa/Nairobi",
  }).format(new Date(`${dateKey}T12:00:00+03:00`));

  async function saveAttendance(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!worker || !hasValidCheckIn) {
      toast.error("Choose the worker's arrival time.");
      return;
    }
    if (isHistoricalDate && !hasValidCheckOut) {
      toast.error("Enter the worker's leaving time for a past date.");
      return;
    }

    setSaving(true);
    try {
      const result = await saveFarmAttendanceAction(
        worker.id,
        dateKey,
        checkInTime,
        checkOutTime || undefined,
        organizationId,
      );
      if (!result.success) throw new Error(result.error);
      onAttendanceSaved(result.data);
      onOpenChange(false);
      toast.success(`${worker.name}'s attendance was recorded.`);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Attendance could not be saved.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog
      open
      onOpenChange={(nextOpen) => {
        if (!saving) onOpenChange(nextOpen);
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {record ? "Edit attendance times" : "Record attendance"}
          </DialogTitle>
          <DialogDescription>
            {worker?.name} · {dateLabel}. Set arrival and, if they have left,
            departure time.
          </DialogDescription>
        </DialogHeader>
        <form
          id="farm-attendance-form"
          key={`${worker?.id ?? "none"}-${dateKey}-${record?.id ?? "new"}`}
          onSubmit={saveAttendance}
          className="space-y-4"
        >
          <FarmTimePicker
            id="farm-check-in"
            label="Arrival time"
            value={checkInTime}
            onChange={setCheckInTime}
            required
          />
          <FarmTimePicker
            id="farm-check-out"
            label="Leaving time"
            value={checkOutTime}
            onChange={setCheckOutTime}
            required={isHistoricalDate}
          />
          {!isHistoricalDate && checkOutTime && (
            <Button
              type="button"
              size="sm"
              variant="link"
              className="h-auto p-0"
              onClick={() => setCheckOutTime("")}
            >
              Clear departure time
            </Button>
          )}
          {!isHistoricalDate && (
            <p className="text-xs text-muted-foreground">
              Leave departure blank if the worker is still on shift. Times are
              recorded in East Africa Time.
            </p>
          )}
          {isHistoricalDate && (
            <p className="text-xs text-muted-foreground">
              Past attendance requires both arrival and departure times.
            </p>
          )}
        </form>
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
            type="submit"
            form="farm-attendance-form"
            disabled={
              saving ||
              !hasValidCheckIn ||
              (isHistoricalDate && !hasValidCheckOut)
            }
          >
            {saving ? "Saving..." : "Save attendance"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
