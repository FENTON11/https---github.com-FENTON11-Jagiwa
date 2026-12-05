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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import {
  createSecurityShiftAction,
  updateSecurityShiftAction,
} from "@/lib/actions/security-shifts";
import type { SecurityOfficerDto, SecurityShiftDto } from "@/lib/security/types";
import { FormEvent, useState } from "react";
import { toast } from "sonner";
import { SecurityTimePicker } from "./SecurityTimePicker";

export function SecurityShiftEditor({
  open,
  shift,
  dateKey,
  officers,
  organizationId,
  onOpenChange,
  onShiftSaved,
}: {
  open: boolean;
  shift: SecurityShiftDto | null;
  dateKey: string;
  officers: SecurityOfficerDto[];
  organizationId?: string;
  onOpenChange: (open: boolean) => void;
  onShiftSaved: (shift: SecurityShiftDto) => void;
}) {
  const [officerId, setOfficerId] = useState(shift?.officerId ?? "");
  const [startTime, setStartTime] = useState(() =>
    shift ? formatTime(shift.startsAt) : "",
  );
  const [endTime, setEndTime] = useState(() =>
    shift ? formatTime(shift.endsAt) : "",
  );
  const [saving, setSaving] = useState(false);

  async function saveShift(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!officerId || !startTime || !endTime) {
      toast.error("Choose an officer and both shift times.");
      return;
    }
    setSaving(true);
    try {
      const input = { officerId, dateKey, startTime, endTime };
      const result = shift
        ? await updateSecurityShiftAction(shift.id, input, organizationId)
        : await createSecurityShiftAction(input, organizationId);
      if (!result.success) throw new Error(result.error);
      onShiftSaved(result.data);
      onOpenChange(false);
      toast.success(shift ? "Shift updated." : "Shift assigned.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "The shift could not be saved.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!saving) onOpenChange(nextOpen);
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{shift ? "Edit shift" : "Assign a shift"}</DialogTitle>
          <DialogDescription>
            Shifts can run overnight. An officer cannot have overlapping
            assignments.
          </DialogDescription>
        </DialogHeader>
        <form
          id="security-shift-form"
          key={`${shift?.id ?? "new"}-${dateKey}`}
          onSubmit={saveShift}
          className="space-y-4"
        >
          <div className="space-y-2">
            <Label htmlFor="security-shift-officer">Officer</Label>
            <Select value={officerId} onValueChange={setOfficerId}>
              <SelectTrigger id="security-shift-officer">
                <SelectValue placeholder="Choose an officer" />
              </SelectTrigger>
              <SelectContent>
                {officers.map((officer) => (
                  <SelectItem key={officer.id} value={officer.id}>
                    {officer.name} · ID {officer.nationalId}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <SecurityTimePicker
              id="security-shift-start"
              label="Shift starts"
              value={startTime}
              onChange={setStartTime}
            />
            <SecurityTimePicker
              id="security-shift-end"
              label="Shift ends"
              value={endTime}
              onChange={setEndTime}
            />
          </div>
          {startTime && endTime && endTime <= startTime && (
            <p className="text-xs text-muted-foreground">
              The end time is on the next day, so this is an overnight shift.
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
            form="security-shift-form"
            disabled={saving || !officerId || !startTime || !endTime}
          >
            {saving ? "Saving..." : shift ? "Save changes" : "Assign shift"}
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
