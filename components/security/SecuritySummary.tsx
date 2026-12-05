"use client";

import { Card, CardContent } from "@/components/ui/card";
import type {
  SecurityGateLogDto,
  SecurityOfficerDto,
  SecurityShiftDto,
} from "@/lib/security/types";
import { motion, useReducedMotion } from "framer-motion";
import { ClipboardCheck, DoorOpen, ShieldCheck, UsersRound } from "lucide-react";

export function SecuritySummary({
  officers,
  gateLogs,
  shifts,
}: {
  officers: SecurityOfficerDto[];
  gateLogs: SecurityGateLogDto[];
  shifts: SecurityShiftDto[];
}) {
  const reduceMotion = useReducedMotion();
  const cards = [
    {
      label: "Security personnel",
      value: String(officers.length),
      note: "Officers in the roster",
      icon: ShieldCheck,
      iconClass: "text-sky-600 dark:text-sky-400",
    },
    {
      label: "Gate entries",
      value: String(gateLogs.length),
      note: "Visitors recorded on this date",
      icon: ClipboardCheck,
      iconClass: "text-violet-600 dark:text-violet-400",
    },
    {
      label: "Currently inside",
      value: String(gateLogs.filter((log) => !log.leftAt).length),
      note: "No leaving time recorded",
      icon: DoorOpen,
      iconClass: "text-orange-600 dark:text-orange-400",
    },
    {
      label: "Shifts attended",
      value: String(
        shifts.filter(
          (shift) =>
            shift.attendance === "present" || shift.attendance === "complete",
        ).length,
      ),
      note: `${shifts.filter((shift) => shift.attendance === "absent").length} absent`,
      icon: UsersRound,
      iconClass: "text-emerald-600 dark:text-emerald-400",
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
              <div>
                <p className="text-sm text-muted-foreground">{label}</p>
                <p className="mt-2 text-2xl font-semibold tracking-tight">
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
