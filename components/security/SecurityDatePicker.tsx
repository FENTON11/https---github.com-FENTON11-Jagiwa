"use client";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { CalendarDays } from "lucide-react";

function parseDateKey(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function toDateKey(value: Date) {
  return `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, "0")}-${String(value.getDate()).padStart(2, "0")}`;
}

export function SecurityDatePicker({
  dateKey,
  todayKey,
  onChange,
  allowFuture = false,
}: {
  dateKey: string;
  todayKey: string;
  onChange: (dateKey: string) => void;
  allowFuture?: boolean;
}) {
  const selectedDate = parseDateKey(dateKey);
  const label = new Intl.DateTimeFormat("en-KE", {
    dateStyle: "medium",
    timeZone: "Africa/Nairobi",
  }).format(new Date(`${dateKey}T12:00:00+03:00`));

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          className="w-full justify-start text-left font-normal"
          aria-label={`Selected date: ${label}`}
        >
          <CalendarDays aria-hidden="true" />
          {label}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-auto p-0">
        <Calendar
          mode="single"
          selected={selectedDate}
          defaultMonth={selectedDate}
          captionLayout="dropdown"
          disabled={(date) => !allowFuture && toDateKey(date) > todayKey}
          onSelect={(date) => {
            if (date) onChange(toDateKey(date));
          }}
        />
      </PopoverContent>
    </Popover>
  );
}
