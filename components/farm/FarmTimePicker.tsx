"use client";

import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const hours = Array.from({ length: 24 }, (_, hour) =>
  String(hour).padStart(2, "0"),
);
const minutes = Array.from({ length: 60 }, (_, minute) =>
  String(minute).padStart(2, "0"),
);

export function FarmTimePicker({
  id,
  label,
  value,
  onChange,
  required = false,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
}) {
  const [selectedHour = "", selectedMinute = ""] = value.split(":");

  function updateTime(hour: string, minute: string) {
    onChange(hour || minute ? `${hour}:${minute}` : "");
  }

  return (
    <div className="space-y-2">
      <Label htmlFor={`${id}-hour`}>
        {label}
        {required && <span className="ml-1 text-destructive">*</span>}
      </Label>
      <div className="grid grid-cols-2 gap-2">
        <Select
          value={selectedHour}
          onValueChange={(hour) => updateTime(hour, selectedMinute)}
        >
          <SelectTrigger aria-label={`${label} hour`} id={`${id}-hour`}>
            <SelectValue placeholder="Hour" />
          </SelectTrigger>
          <SelectContent className="max-h-60">
            {hours.map((hour) => (
              <SelectItem key={hour} value={hour}>
                {hour}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={selectedMinute}
          onValueChange={(minute) => updateTime(selectedHour, minute)}
        >
          <SelectTrigger aria-label={`${label} minute`} id={`${id}-minute`}>
            <SelectValue placeholder="Minute" />
          </SelectTrigger>
          <SelectContent className="max-h-60">
            {minutes.map((minute) => (
              <SelectItem key={minute} value={minute}>
                {minute}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
