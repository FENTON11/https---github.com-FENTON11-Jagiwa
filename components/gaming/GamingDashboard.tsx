"use client";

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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  createGameAction,
  createGameSessionAction,
} from "@/lib/actions/gaming";
import type { GameDto, GameSessionDto, GamingAccess } from "@/lib/gaming/types";
import { CalendarClock, Clock3, Gamepad2, Plus, Timer } from "lucide-react";
import { FormEvent, useState } from "react";
import { toast } from "sonner";

type GamingDashboardProps = {
  initialGames: GameDto[];
  initialSessions: GameSessionDto[];
  organizationId?: string;
  organizationName: string;
  user: GamingAccess["user"];
};

const sessionHours = Array.from({ length: 24 }, (_, hour) =>
  String(hour).padStart(2, "0"),
);
const sessionMinutes = Array.from({ length: 60 }, (_, minute) =>
  String(minute).padStart(2, "0"),
);

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("en-KE", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Africa/Nairobi",
  }).format(new Date(value));
}

function formatDuration(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  if (!hours) return `${remainingMinutes} min`;
  if (!remainingMinutes) return `${hours} hr`;
  return `${hours} hr ${remainingMinutes} min`;
}

function parseNairobiDateTime(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return null;
  const date = new Date(`${value}:00+03:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

function getTodayDateKey() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Nairobi",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  return `${parts.find((part) => part.type === "year")?.value}-${parts.find((part) => part.type === "month")?.value}-${parts.find((part) => part.type === "day")?.value}`;
}

function SessionTimePicker({
  id,
  label,
  value,
  onChange,
  disabled,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  disabled: boolean;
}) {
  const [selectedHour = "", selectedMinute = ""] = value.split(":");

  function updateTime(hour: string, minute: string) {
    onChange(hour || minute ? `${hour}:${minute}` : "");
  }

  return (
    <div className="space-y-2">
      <Label htmlFor={`${id}-hour`}>{label}</Label>
      <div className="grid grid-cols-2 gap-2">
        <Select
          value={selectedHour}
          onValueChange={(hour) => updateTime(hour, selectedMinute)}
          disabled={disabled}
        >
          <SelectTrigger id={`${id}-hour`} aria-label={`${label} hour`}>
            <SelectValue placeholder="Hour" />
          </SelectTrigger>
          <SelectContent className="max-h-60">
            {sessionHours.map((hour) => (
              <SelectItem key={hour} value={hour}>
                {hour}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={selectedMinute}
          onValueChange={(minute) => updateTime(selectedHour, minute)}
          disabled={disabled}
        >
          <SelectTrigger
            aria-label={`${label} minute`}
            aria-describedby={`${id}-hint`}
          >
            <SelectValue placeholder="Minute" />
          </SelectTrigger>
          <SelectContent className="max-h-60">
            {sessionMinutes.map((minute) => (
              <SelectItem key={minute} value={minute}>
                {minute}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <span id={`${id}-hint`} className="sr-only">
        Choose the minute for {label.toLowerCase()}.
      </span>
    </div>
  );
}

export default function GamingDashboard({
  initialGames,
  initialSessions,
  organizationId,
  organizationName,
  user,
}: GamingDashboardProps) {
  const [games, setGames] = useState(initialGames);
  const [sessions, setSessions] = useState(initialSessions);
  const [selectedGameId, setSelectedGameId] = useState(
    initialGames[0]?.id ?? "",
  );
  const [gameDialogOpen, setGameDialogOpen] = useState(false);
  const [savingGame, setSavingGame] = useState(false);
  const [savingSession, setSavingSession] = useState(false);
  const [gameError, setGameError] = useState("");
  const [sessionDate] = useState(getTodayDateKey);
  const [startedTime, setStartedTime] = useState("");
  const [stoppedTime, setStoppedTime] = useState("");
  const sessionDateLabel = new Intl.DateTimeFormat("en-KE", {
    dateStyle: "full",
    timeZone: "Africa/Nairobi",
  }).format(new Date(`${sessionDate}T12:00:00+03:00`));

  async function submitGame(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSavingGame(true);
    setGameError("");
    const form = event.currentTarget;
    const formData = new FormData(form);

    try {
      const result = await createGameAction(
        { name: String(formData.get("name") ?? "") },
        organizationId,
      );
      if (!result.success) throw new Error(result.error);
      setGames((current) =>
        [...current, result.data].sort((left, right) =>
          left.name.localeCompare(right.name),
        ),
      );
      setSelectedGameId(result.data.id);
      form.reset();
      setGameDialogOpen(false);
      toast.success(`${result.data.name} added to your games.`);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "The game could not be added.";
      setGameError(message);
      toast.error(message);
    } finally {
      setSavingGame(false);
    }
  }

  async function submitSession(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedGameId) {
      toast.error("Add a game before recording a session.");
      return;
    }

    const startedAt = parseNairobiDateTime(`${sessionDate}T${startedTime}`);
    const stoppedAt = parseNairobiDateTime(`${sessionDate}T${stoppedTime}`);
    if (
      !startedAt ||
      !stoppedAt ||
      stoppedAt <= startedAt
    ) {
      toast.error("Enter a stop time later than the start time.");
      return;
    }

    setSavingSession(true);
    try {
      const result = await createGameSessionAction(
        {
          gameId: selectedGameId,
          startedAt: startedAt.toISOString(),
          stoppedAt: stoppedAt.toISOString(),
        },
        organizationId,
      );
      if (!result.success) throw new Error(result.error);
      setSessions((current) =>
        [result.data, ...current].sort(
          (left, right) =>
            new Date(right.startedAt).getTime() -
            new Date(left.startedAt).getTime(),
        ),
      );
      setStartedTime("");
      setStoppedTime("");
      toast.success("Play session recorded.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "The session could not be recorded.",
      );
    } finally {
      setSavingSession(false);
    }
  }

  return (
    <>
      <main className="mx-auto max-w-[1500px] pb-10 pt-5 text-foreground">
        <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <Gamepad2 className="size-4 text-violet-600 dark:text-violet-400" />
              Gaming workspace <span className="text-border">/</span>{" "}
              {organizationName}
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
              Games &amp; play sessions
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Welcome, {user.name}. Manage your games and keep track of play time.
            </p>
          </div>
          <Button onClick={() => setGameDialogOpen(true)}>
            <Plus aria-hidden="true" />
            Add game
          </Button>
        </header>

        <section className="mb-5 grid gap-4 sm:grid-cols-2">
          <Card>
            <CardContent className="flex items-center gap-4 pt-6">
              <div className="rounded-lg bg-violet-500/10 p-3 text-violet-600 dark:text-violet-400">
                <Gamepad2 className="size-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Games available</p>
                <p className="text-2xl font-semibold">{games.length}</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="flex items-center gap-4 pt-6">
              <div className="rounded-lg bg-sky-500/10 p-3 text-sky-600 dark:text-sky-400">
                <Clock3 className="size-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">
                  Sessions recorded
                </p>
                <p className="text-2xl font-semibold">{sessions.length}</p>
              </div>
            </CardContent>
          </Card>
        </section>

        <section className="mb-5 grid items-start gap-5 xl:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Game catalog</CardTitle>
              <p className="text-sm text-muted-foreground">
                Games in this organization’s collection.
              </p>
            </CardHeader>
            <CardContent>
              {games.length ? (
                <ul className="grid gap-3 sm:grid-cols-2">
                  {games.map((game) => (
                    <li
                      key={game.id}
                      className="flex items-center gap-3 rounded-lg border p-3"
                    >
                      <span className="rounded-md bg-muted p-2">
                        <Gamepad2
                          className="size-4 text-muted-foreground"
                          aria-hidden="true"
                        />
                      </span>
                      <span className="truncate font-medium">{game.name}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="rounded-xl border border-dashed px-6 py-10 text-center">
                  <Gamepad2
                    className="mx-auto size-8 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <p className="mt-3 font-medium">No games added yet</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Add the games available for people to play.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Record a play session</CardTitle>
              <p className="text-sm text-muted-foreground">
                Choose a game and enter the start and stop times in East Africa
                Time (EAT). Times are recorded to the nearest minute.
              </p>
            </CardHeader>
            <CardContent>
              <form onSubmit={submitSession} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="session-game">Game</Label>
                  <Select
                    value={selectedGameId}
                    onValueChange={setSelectedGameId}
                    disabled={!games.length || savingSession}
                  >
                    <SelectTrigger id="session-game">
                      <SelectValue placeholder="Choose a game" />
                    </SelectTrigger>
                    <SelectContent>
                      {games.map((game) => (
                        <SelectItem key={game.id} value={game.id}>
                          {game.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <p className="text-sm text-muted-foreground">
                  Session date: {sessionDateLabel} (today)
                </p>
                <div className="grid gap-4 sm:grid-cols-2">
                  <SessionTimePicker
                    id="session-started-at"
                    label="Started playing"
                    value={startedTime}
                    onChange={setStartedTime}
                    disabled={!games.length || savingSession}
                  />
                  <SessionTimePicker
                    id="session-stopped-at"
                    label="Stopped playing"
                    value={stoppedTime}
                    onChange={setStoppedTime}
                    disabled={!games.length || savingSession}
                  />
                </div>
                {!games.length && (
                  <p className="text-sm text-muted-foreground">
                    Add a game before you can record a session.
                  </p>
                )}
                <Button
                  type="submit"
                  disabled={!games.length || savingSession}
                  className="w-full sm:w-auto"
                >
                  <Timer aria-hidden="true" />
                  {savingSession ? "Recording..." : "Record session"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </section>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarClock className="size-5" aria-hidden="true" />
              Recent sessions
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Showing the latest {sessions.length} recorded sessions.
            </p>
          </CardHeader>
          <CardContent>
            {sessions.length ? (
              <Table className="min-w-[760px]">
                <TableHeader>
                  <TableRow className="text-xs uppercase text-muted-foreground">
                    <TableHead>Game</TableHead>
                    <TableHead>Started</TableHead>
                    <TableHead>Stopped</TableHead>
                    <TableHead>Duration</TableHead>
                    <TableHead>Recorded by</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sessions.map((session) => (
                    <TableRow key={session.id}>
                      <TableCell className="font-medium">
                        {session.gameName}
                      </TableCell>
                      <TableCell>{formatDateTime(session.startedAt)}</TableCell>
                      <TableCell>{formatDateTime(session.stoppedAt)}</TableCell>
                      <TableCell>{formatDuration(session.durationMinutes)}</TableCell>
                      <TableCell>{session.recordedByName}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="rounded-xl border border-dashed px-6 py-10 text-center">
                <Clock3
                  className="mx-auto size-8 text-muted-foreground"
                  aria-hidden="true"
                />
                <p className="mt-3 font-medium">No sessions recorded yet</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Recorded sessions will appear here.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </main>

      <Dialog
        open={gameDialogOpen}
        onOpenChange={(open) => {
          setGameDialogOpen(open);
          if (!open) setGameError("");
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add a game</DialogTitle>
            <DialogDescription>
              Add a game to this organization’s catalog so sessions can be
              recorded for it.
            </DialogDescription>
          </DialogHeader>
          <form id="add-game-form" onSubmit={submitGame} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="game-name">Game name</Label>
              <Input
                id="game-name"
                name="name"
                minLength={2}
                maxLength={80}
                placeholder="e.g. Pool, FIFA, Chess"
                required
                autoFocus
              />
            </div>
            {gameError && (
              <p role="alert" className="text-sm text-destructive">
                {gameError}
              </p>
            )}
          </form>
          <DialogFooter>
            <Button type="submit" form="add-game-form" disabled={savingGame}>
              {savingGame ? "Adding..." : "Add game"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
