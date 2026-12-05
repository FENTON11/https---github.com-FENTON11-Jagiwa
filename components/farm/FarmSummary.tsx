"use client";

import { Card, CardContent } from "@/components/ui/card";
import type {
  FarmAttendanceDto,
  FarmWorkerDto,
} from "@/lib/farm/types";
import { motion, useReducedMotion } from "framer-motion";
import { Clock3, UserCheck, UserRound, UserX } from "lucide-react";

export function FarmSummary({
  workers,
  attendance,
}: {
  workers: FarmWorkerDto[];
  attendance: FarmAttendanceDto[];
}) {
  const reduceMotion = useReducedMotion();
  const checkedInCount = attendance.length;
  const hoursWorked = attendance.reduce(
    (total, record) => total + record.hoursWorked,
    0,
  );
  const cards = [
    {
      label: "Farm workers",
      value: workers.length.toLocaleString("en-KE"),
      note: "Active roster",
      icon: UserRound,
      iconClass: "text-sky-600 dark:text-sky-400",
    },
    {
      label: "Checked in",
      value: checkedInCount.toLocaleString("en-KE"),
      note: "Attendance records for this day",
      icon: UserCheck,
      iconClass: "text-emerald-600 dark:text-emerald-400",
    },
    {
      label: "Not recorded",
      value: Math.max(workers.length - checkedInCount, 0).toLocaleString(
        "en-KE",
      ),
      note: "No check-in for this day",
      icon: UserX,
      iconClass: "text-orange-600 dark:text-orange-400",
    },
    {
      label: "Hours recorded",
      value: `${hoursWorked.toFixed(2)} h`,
      note: "Across all attendance records",
      icon: Clock3,
      iconClass: "text-violet-600 dark:text-violet-400",
    },
  ];

  return (
    <section className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map(({ label, value, note, icon: Icon, iconClass }, index) => (
        <motion.div
          key={label}
          initial={reduceMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.2, delay: index * 0.04 }}
        >
          <Card className="h-full">
            <CardContent className="flex items-start justify-between gap-3 pt-6">
              <div className="min-w-0">
                <p className="text-sm text-muted-foreground">{label}</p>
                <p className="mt-2 truncate text-2xl font-semibold tracking-tight">
                  {value}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">{note}</p>
              </div>
              <span className={`rounded-lg bg-muted p-2.5 ${iconClass}`}>
                <Icon className="size-5" aria-hidden="true" />
              </span>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </section>
  );
}
