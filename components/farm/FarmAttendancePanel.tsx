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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type {
  FarmAttendanceDto,
  FarmWorkerDto,
} from "@/lib/farm/types";
import { Clock3, Pencil, Plus } from "lucide-react";
import { useState } from "react";
import { FarmAttendanceEditor } from "./FarmAttendanceEditor";
import { FarmDatePicker } from "./FarmDatePicker";

type AttendanceRow = {
  workerId: string;
  workerName: string;
  nationalId: string;
  record?: FarmAttendanceDto;
  isOnRoster: boolean;
};

function formatTime(value: string) {
  return new Intl.DateTimeFormat("en-KE", {
    timeStyle: "short",
    timeZone: "Africa/Nairobi",
  }).format(new Date(value));
}

export function FarmAttendancePanel({
  workers,
  attendance,
  organizationId,
  dateKey,
  todayKey,
  onDateChange,
  onAttendanceSaved,
}: {
  workers: FarmWorkerDto[];
  attendance: FarmAttendanceDto[];
  organizationId?: string;
  dateKey: string;
  todayKey: string;
  onDateChange: (dateKey: string) => void;
  onAttendanceSaved: (record: FarmAttendanceDto) => void;
}) {
  const [editingRow, setEditingRow] = useState<AttendanceRow | null>(null);
  const attendanceByWorker = new Map(
    attendance.map((record) => [record.workerId, record]),
  );
  const rows: AttendanceRow[] = [
    ...workers.map((worker) => ({
      workerId: worker.id,
      workerName: worker.name,
      nationalId: worker.nationalId,
      record: attendanceByWorker.get(worker.id),
      isOnRoster: true,
    })),
    ...attendance
      .filter((record) => !workers.some((worker) => worker.id === record.workerId))
      .map((record) => ({
        workerId: record.workerId,
        workerName: record.workerName,
        nationalId: record.workerNationalId,
        record,
        isOnRoster: false,
      })),
  ];

  return (
    <>
      <Card>
        <CardHeader className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <CardTitle>Daily attendance</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">
              Choose a past or current day, then record each worker’s arrival
              and leaving times.
            </p>
          </div>
          <div className="w-full max-w-xs space-y-2">
            <p className="text-sm font-medium">Attendance date</p>
            <FarmDatePicker
              dateKey={dateKey}
              todayKey={todayKey}
              onChange={onDateChange}
            />
          </div>
        </CardHeader>
        <CardContent>
          {rows.length ? (
            <Table className="min-w-[850px]">
              <TableHeader>
                <TableRow className="text-xs uppercase text-muted-foreground">
                  <TableHead>Worker</TableHead>
                  <TableHead>National ID</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Time in</TableHead>
                  <TableHead>Time out</TableHead>
                  <TableHead className="text-right">Hours</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((row) => {
                  const record = row.record;
                  const isCheckedIn = Boolean(record && !record.checkedOutAt);
                  const isCheckedOut = Boolean(record?.checkedOutAt);
                  const status = isCheckedOut
                    ? "Complete"
                    : isCheckedIn
                      ? "On shift"
                      : dateKey === todayKey
                        ? "Not checked in"
                        : "Absent";
                  return (
                    <TableRow key={row.workerId}>
                      <TableCell className="font-medium">
                        {row.workerName}
                        {!row.isOnRoster && (
                          <span className="ml-2 text-xs text-muted-foreground">
                            Removed from roster
                          </span>
                        )}
                      </TableCell>
                      <TableCell>{row.nationalId}</TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            isCheckedOut
                              ? "secondary"
                              : isCheckedIn
                                ? "default"
                                : "outline"
                          }
                        >
                          {status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {record ? formatTime(record.checkedInAt) : "—"}
                      </TableCell>
                      <TableCell>
                        {record?.checkedOutAt
                          ? formatTime(record.checkedOutAt)
                          : "—"}
                      </TableCell>
                      <TableCell className="text-right">
                        {record ? `${record.hoursWorked.toFixed(2)} h` : "—"}
                      </TableCell>
                      <TableCell className="text-right">
                        {row.isOnRoster && (
                          <Button
                            size="sm"
                            variant={record ? "outline" : "default"}
                            onClick={() => setEditingRow(row)}
                          >
                            {record ? (
                              <Pencil aria-hidden="true" />
                            ) : (
                              <Plus aria-hidden="true" />
                            )}
                            {record ? "Edit times" : "Record times"}
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          ) : (
            <div className="rounded-xl border border-dashed px-6 py-12 text-center">
              <Clock3
                className="mx-auto size-8 text-muted-foreground"
                aria-hidden="true"
              />
              <p className="mt-3 font-medium">No workers to show</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Add farm workers to start tracking daily attendance.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {editingRow && (
        <FarmAttendanceEditor
          key={`${editingRow.workerId}-${dateKey}-${editingRow.record?.id ?? "new"}`}
          worker={{
                id: editingRow.workerId,
                name: editingRow.workerName,
                nationalId: editingRow.nationalId,
          }}
          record={editingRow.record}
          dateKey={dateKey}
          todayKey={todayKey}
          organizationId={organizationId}
          onOpenChange={(open) => {
            if (!open) setEditingRow(null);
          }}
          onAttendanceSaved={onAttendanceSaved}
        />
      )}
    </>
  );
}
