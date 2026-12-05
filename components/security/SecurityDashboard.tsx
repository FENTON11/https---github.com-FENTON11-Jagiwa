"use client";

import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type {
  SecurityAccess,
  SecurityGateLogDto,
  SecurityOfficerDto,
  SecurityShiftDto,
} from "@/lib/security/types";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ClipboardCheck, Shield, ShieldCheck, UsersRound } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { SecurityGateLogsPanel } from "./SecurityGateLogsPanel";
import { SecurityPersonnelPanel } from "./SecurityPersonnelPanel";
import { SecurityShiftsPanel } from "./SecurityShiftsPanel";
import { SecuritySummary } from "./SecuritySummary";

type SecurityView = "Gate register" | "Shift schedule" | "Personnel";

const securityViews: { label: SecurityView; icon: typeof Shield }[] = [
  { label: "Gate register", icon: ClipboardCheck },
  { label: "Shift schedule", icon: ShieldCheck },
  { label: "Personnel", icon: UsersRound },
];

function isSecurityView(value: string): value is SecurityView {
  return securityViews.some((view) => view.label === value);
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-KE", {
    dateStyle: "full",
    timeZone: "Africa/Nairobi",
  }).format(new Date(`${value}T00:00:00.000Z`));
}

export default function SecurityDashboard({
  initialOfficers,
  initialGateLogs,
  initialShifts,
  organizationId,
  organizationName,
  user,
  gateDateKey,
  shiftDateKey,
  todayKey,
}: {
  initialOfficers: SecurityOfficerDto[];
  initialGateLogs: SecurityGateLogDto[];
  initialShifts: SecurityShiftDto[];
  organizationId?: string;
  organizationName: string;
  user: SecurityAccess["user"];
  gateDateKey: string;
  shiftDateKey: string;
  todayKey: string;
}) {
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const [officers, setOfficers] = useState(initialOfficers);
  const [gateLogs, setGateLogs] = useState(initialGateLogs);
  const [shifts, setShifts] = useState(initialShifts);
  const [activeView, setActiveView] = useState<SecurityView>("Gate register");

  function updateOfficer(officer: SecurityOfficerDto) {
    setOfficers((current) => {
      const exists = current.some((item) => item.id === officer.id);
      return [...(exists ? current.filter((item) => item.id !== officer.id) : current), officer]
        .sort((left, right) => left.name.localeCompare(right.name));
    });
  }

  function updateGateLog(log: SecurityGateLogDto) {
    setGateLogs((current) => {
      const exists = current.some((item) => item.id === log.id);
      return [
        ...(exists ? current.filter((item) => item.id !== log.id) : current),
        log,
      ].sort(
        (left, right) =>
          new Date(right.arrivalAt).getTime() -
          new Date(left.arrivalAt).getTime(),
      );
    });
  }

  function updateShift(shift: SecurityShiftDto) {
    setShifts((current) => {
      const exists = current.some((item) => item.id === shift.id);
      return [...(exists ? current.filter((item) => item.id !== shift.id) : current), shift]
        .sort(
          (left, right) =>
            new Date(left.startsAt).getTime() -
            new Date(right.startsAt).getTime(),
        );
    });
  }

  function changeDates(nextGateDate?: string, nextShiftDate?: string) {
    const query = new URLSearchParams();
    if (organizationId) query.set("organizationId", organizationId);
    const gateDate = nextGateDate ?? gateDateKey;
    const shiftDate = nextShiftDate ?? shiftDateKey;
    if (gateDate !== todayKey) query.set("gateDate", gateDate);
    if (shiftDate !== todayKey) query.set("shiftDate", shiftDate);
    const search = query.toString();
    router.push(search ? `/security?${search}` : "/security");
  }

  return (
    <motion.main
      initial={reduceMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: reduceMotion ? 0 : 0.2 }}
      className="mx-auto max-w-[1500px] pb-10 pt-5 text-foreground"
    >
      <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Shield className="size-4 text-sky-600 dark:text-sky-400" />
            Security workspace <span className="text-border">/</span>{" "}
            {organizationName}
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
            Security operations
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Welcome, {user.name}. Manage gate activity, personnel, and shift
            attendance.
          </p>
        </div>
        <Badge variant="secondary">{formatDate(todayKey)}</Badge>
      </header>

      <SecuritySummary
        officers={officers}
        gateLogs={gateLogs}
        shifts={shifts}
      />

      <Tabs
        value={activeView}
        onValueChange={(value) => {
          if (isSecurityView(value)) setActiveView(value);
        }}
        className="mb-5"
      >
        <TabsList className="grid h-auto w-full max-w-2xl grid-cols-1 sm:grid-cols-3">
          {securityViews.map(({ label, icon: Icon }) => (
            <TabsTrigger
              key={label}
              value={label}
              className="gap-2 whitespace-normal px-3 py-2.5"
            >
              <Icon className="size-4 shrink-0" aria-hidden="true" />
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={activeView}
          initial={reduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduceMotion ? undefined : { opacity: 0, y: -4 }}
          transition={{ duration: reduceMotion ? 0 : 0.18 }}
        >
          {activeView === "Gate register" && (
            <SecurityGateLogsPanel
              logs={gateLogs}
              organizationId={organizationId}
              dateKey={gateDateKey}
              todayKey={todayKey}
              onDateChange={(date) => changeDates(date)}
              onLogSaved={updateGateLog}
              onLogDeleted={(logId) =>
                setGateLogs((current) =>
                  current.filter((log) => log.id !== logId),
                )
              }
            />
          )}
          {activeView === "Shift schedule" && (
            <SecurityShiftsPanel
              shifts={shifts}
              officers={officers}
              organizationId={organizationId}
              dateKey={shiftDateKey}
              todayKey={todayKey}
              onDateChange={(date) => changeDates(undefined, date)}
              onShiftSaved={updateShift}
              onShiftDeleted={(shiftId) =>
                setShifts((current) =>
                  current.filter((shift) => shift.id !== shiftId),
                )
              }
            />
          )}
          {activeView === "Personnel" && (
            <SecurityPersonnelPanel
              officers={officers}
              organizationId={organizationId}
              onOfficerSaved={updateOfficer}
              onOfficerDeleted={(officerId) =>
                setOfficers((current) =>
                  current.filter((officer) => officer.id !== officerId),
                )
              }
            />
          )}
        </motion.div>
      </AnimatePresence>
    </motion.main>
  );
}
