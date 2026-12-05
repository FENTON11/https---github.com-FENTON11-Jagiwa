"use client";

import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type {
  FarmAccess,
  FarmAttendanceDto,
  FarmRequestDto,
  FarmWorkerDto,
} from "@/lib/farm/types";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ClipboardList,
  Sprout,
  UsersRound,
  UserRoundCheck,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FarmAttendancePanel } from "./FarmAttendancePanel";
import { FarmRequestsPanel } from "./FarmRequestsPanel";
import { FarmSummary } from "./FarmSummary";
import { FarmWorkersPanel } from "./FarmWorkersPanel";

type FarmView = "Workers" | "Attendance" | "Supply requests";

const farmViews: { label: FarmView; icon: typeof UsersRound }[] = [
  { label: "Workers", icon: UsersRound },
  { label: "Attendance", icon: UserRoundCheck },
  { label: "Supply requests", icon: ClipboardList },
];

type FarmDashboardProps = {
  initialWorkers: FarmWorkerDto[];
  initialAttendance: FarmAttendanceDto[];
  initialRequests: FarmRequestDto[];
  organizationId?: string;
  organizationName: string;
  user: FarmAccess["user"];
  dateKey: string;
  todayKey: string;
};

function isFarmView(value: string): value is FarmView {
  return farmViews.some((view) => view.label === value);
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-KE", {
    dateStyle: "full",
    timeZone: "Africa/Nairobi",
  }).format(new Date(`${value}T00:00:00.000Z`));
}

export default function FarmDashboard({
  initialWorkers,
  initialAttendance,
  initialRequests,
  organizationId,
  organizationName,
  user,
  dateKey,
  todayKey,
}: FarmDashboardProps) {
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const [workers, setWorkers] = useState(initialWorkers);
  const [attendance, setAttendance] = useState(initialAttendance);
  const [requests, setRequests] = useState(initialRequests);
  const [activeView, setActiveView] = useState<FarmView>("Attendance");

  function updateWorker(worker: FarmWorkerDto) {
    setWorkers((current) => {
      const exists = current.some((item) => item.id === worker.id);
      return [...(exists ? current.filter((item) => item.id !== worker.id) : current), worker]
        .sort((left, right) => left.name.localeCompare(right.name));
    });
  }

  function updateAttendance(record: FarmAttendanceDto) {
    setAttendance((current) => {
      const exists = current.some((item) => item.workerId === record.workerId);
      return exists
        ? current.map((item) =>
            item.workerId === record.workerId ? record : item,
          )
        : [record, ...current];
    });
  }

  function updateRequest(request: FarmRequestDto) {
    setRequests((current) => {
      const exists = current.some((item) => item.id === request.id);
      return exists
        ? current.map((item) => (item.id === request.id ? request : item))
        : [request, ...current];
    });
  }

  function changeAttendanceDate(nextDate: string) {
    const query = new URLSearchParams();
    if (organizationId) query.set("organizationId", organizationId);
    if (nextDate !== todayKey) query.set("date", nextDate);
    const queryString = query.toString();
    router.push(queryString ? `/farm?${queryString}` : "/farm");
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
            <Sprout className="size-4 text-emerald-600 dark:text-emerald-400" />
            Farm workspace <span className="text-border">/</span>{" "}
            {organizationName}
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
            Farm operations
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Welcome, {user.name}. Manage your workforce, attendance, and supply
            requests.
          </p>
        </div>
        <Badge variant="secondary">{formatDate(dateKey)}</Badge>
      </header>

      <FarmSummary workers={workers} attendance={attendance} />

      <Tabs
        value={activeView}
        onValueChange={(value) => {
          if (isFarmView(value)) setActiveView(value);
        }}
        className="mb-5"
      >
        <TabsList className="grid h-auto w-full max-w-2xl grid-cols-1 sm:grid-cols-3">
          {farmViews.map(({ label, icon: Icon }) => (
            <TabsTrigger
              key={label}
              value={label}
              className="gap-2 whitespace-normal px-3 py-2.5"
            >
              <Icon className="size-4 shrink-0" aria-hidden="true" />
              {label}
              {label === "Supply requests" &&
                requests.some((request) => request.status === "pending") && (
                  <Badge variant="secondary">
                    {
                      requests.filter((request) => request.status === "pending")
                        .length
                    }
                  </Badge>
                )}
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
          {activeView === "Workers" && (
            <FarmWorkersPanel
              workers={workers}
              organizationId={organizationId}
              onWorkerSaved={updateWorker}
              onWorkerDeleted={(workerId) =>
                setWorkers((current) =>
                  current.filter((worker) => worker.id !== workerId),
                )
              }
            />
          )}
          {activeView === "Attendance" && (
            <FarmAttendancePanel
              workers={workers}
              attendance={attendance}
              organizationId={organizationId}
              dateKey={dateKey}
              todayKey={todayKey}
              onDateChange={changeAttendanceDate}
              onAttendanceSaved={updateAttendance}
            />
          )}
          {activeView === "Supply requests" && (
            <FarmRequestsPanel
              requests={requests}
              organizationId={organizationId}
              user={user}
              onRequestSaved={updateRequest}
              onRequestDeleted={(requestId) =>
                setRequests((current) =>
                  current.filter((request) => request.id !== requestId),
                )
              }
            />
          )}
        </motion.div>
      </AnimatePresence>
    </motion.main>
  );
}
