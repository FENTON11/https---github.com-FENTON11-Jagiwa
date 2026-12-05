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
import { Textarea } from "@/components/ui/textarea";
import {
  createSecurityGateLogAction,
  updateSecurityGateLogAction,
} from "@/lib/actions/security-gate";
import type { SecurityGateLogDto } from "@/lib/security/types";
import { FormEvent, useState } from "react";
import { toast } from "sonner";
import { SecurityTimePicker } from "./SecurityTimePicker";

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

export function SecurityGateLogEditor({
  open,
  log,
  dateKey,
  todayKey,
  organizationId,
  onOpenChange,
  onLogSaved,
}: {
  open: boolean;
  log: SecurityGateLogDto | null;
  dateKey: string;
  todayKey: string;
  organizationId?: string;
  onOpenChange: (open: boolean) => void;
  onLogSaved: (log: SecurityGateLogDto) => void;
}) {
  const [arrivalTime, setArrivalTime] = useState(() =>
    log?.arrivalAt
      ? formatTimeInput(log.arrivalAt)
      : dateKey === todayKey
        ? getCurrentTime()
        : "",
  );
  const [leavingTime, setLeavingTime] = useState(() =>
    log?.leftAt ? formatTimeInput(log.leftAt) : "",
  );
  const [saving, setSaving] = useState(false);
  const isHistoricalDate = dateKey < todayKey;
  const hasValidArrival = timePattern.test(arrivalTime);
  const hasValidLeaving = timePattern.test(leavingTime);

  async function saveLog(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!hasValidArrival || (isHistoricalDate && !hasValidLeaving)) {
      toast.error(
        isHistoricalDate
          ? "Choose valid arrival and leaving times."
          : "Choose a valid arrival time.",
      );
      return;
    }

    setSaving(true);
    const formData = new FormData(event.currentTarget);
    const input = {
      personName: String(formData.get("personName") ?? ""),
      nationalId: String(formData.get("nationalId") ?? ""),
      organizationOrCompany: String(
        formData.get("organizationOrCompany") ?? "",
      ),
      purpose: String(formData.get("purpose") ?? ""),
      itemsBrought: String(formData.get("itemsBrought") ?? ""),
      itemsTakenOut: String(formData.get("itemsTakenOut") ?? ""),
      dateKey,
      arrivalTime,
      ...(leavingTime ? { leavingTime } : {}),
    };
    try {
      const result = log
        ? await updateSecurityGateLogAction(log.id, input, organizationId)
        : await createSecurityGateLogAction(input, organizationId);
      if (!result.success) throw new Error(result.error);
      onLogSaved(result.data);
      onOpenChange(false);
      toast.success(log ? "Gate record updated." : "Gate entry recorded.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "The gate record could not be saved.",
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
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{log ? "Edit gate record" : "Record gate entry"}</DialogTitle>
          <DialogDescription>
            Record who entered, their belongings, and when they left. The
            current user is saved as the recorder.
          </DialogDescription>
        </DialogHeader>
        <form
          id="security-gate-log-form"
          key={`${log?.id ?? "new"}-${dateKey}`}
          onSubmit={saveLog}
          className="space-y-4"
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="gate-person-name">Visitor / person name</Label>
              <Input
                id="gate-person-name"
                name="personName"
                minLength={2}
                maxLength={100}
                defaultValue={log?.personName}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="gate-national-id">National ID / document</Label>
              <Input
                id="gate-national-id"
                name="nationalId"
                maxLength={30}
                defaultValue={log?.nationalId}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="gate-company">Company / organization</Label>
              <Input
                id="gate-company"
                name="organizationOrCompany"
                maxLength={100}
                defaultValue={log?.organizationOrCompany}
              />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="gate-purpose">Purpose of visit</Label>
              <Input
                id="gate-purpose"
                name="purpose"
                minLength={2}
                maxLength={300}
                defaultValue={log?.purpose}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="gate-items-brought">Items brought in</Label>
              <Textarea
                id="gate-items-brought"
                name="itemsBrought"
                maxLength={1000}
                defaultValue={log?.itemsBrought}
                placeholder="List items or write None"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="gate-items-taken-out">Items taken out</Label>
              <Textarea
                id="gate-items-taken-out"
                name="itemsTakenOut"
                maxLength={1000}
                defaultValue={log?.itemsTakenOut}
                placeholder="List items or write None"
              />
            </div>
            <SecurityTimePicker
              id="gate-arrival"
              label="Arrival time"
              value={arrivalTime}
              onChange={setArrivalTime}
            />
            <SecurityTimePicker
              id="gate-leaving"
              label={`Leaving time${isHistoricalDate ? " (required)" : ""}`}
              value={leavingTime}
              onChange={setLeavingTime}
            />
          </div>
          {!isHistoricalDate && leavingTime && (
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
          {isHistoricalDate && (
            <p className="text-xs text-muted-foreground">
              Past visits require both arrival and leaving times.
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
            form="security-gate-log-form"
            disabled={
              saving ||
              !hasValidArrival ||
              (isHistoricalDate && !hasValidLeaving)
            }
          >
            {saving ? "Saving..." : log ? "Save changes" : "Record entry"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
