"use client";

import { ChevronDown } from "@/components/icons";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import type { DateRange } from "react-day-picker";
import type { AnalyticsRange } from "@/schemas/analytics.schema";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

type DateRangePickerProps = {
  range: AnalyticsRange;
  from?: string;
  to?: string;
};

const presets: { value: Exclude<AnalyticsRange, "custom">; label: string }[] = [
  { value: "7d", label: "Last 7 days" },
  { value: "30d", label: "Last 30 days" },
  { value: "90d", label: "Last 90 days" },
];

function rangeLabel(range: AnalyticsRange, from?: string, to?: string) {
  if (range === "custom" && from && to) {
    return `${from} – ${to}`;
  }

  return presets.find((preset) => preset.value === range)?.label ?? "Custom range";
}

export function toCalendarDate(value?: string) {
  if (!value) return undefined;

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);

  return Number.isNaN(date.getTime()) ? undefined : date;
}

export function toUrlDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export default function DateRangePicker({
  range,
  from,
  to,
}: DateRangePickerProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);
  const [calendarRange, setCalendarRange] = useState<DateRange | undefined>();

  function changeOpen(nextOpen: boolean) {
    setOpen(nextOpen);
    if (!nextOpen) {
      setShowCalendar(false);
      setCalendarRange(undefined);
    }
  }

  function choosePreset(nextRange: Exclude<AnalyticsRange, "custom">) {
    const params = new URLSearchParams(searchParams.toString());

    params.set("range", nextRange);
    params.delete("from");
    params.delete("to");

    router.push(`${pathname}?${params.toString()}`);
    setOpen(false);
    setShowCalendar(false);
    setCalendarRange(undefined);
  }

  function chooseCustomRange(selectedRange: DateRange | undefined) {
    setCalendarRange(selectedRange);

    if (!selectedRange?.from || !selectedRange.to) return;
    if (selectedRange.from.getTime() === selectedRange.to.getTime()) return;

    const params = new URLSearchParams(searchParams.toString());

    params.set("range", "custom");
    params.set("from", toUrlDate(selectedRange.from));
    params.set("to", toUrlDate(selectedRange.to));

    router.push(`${pathname}?${params.toString()}`);
    setOpen(false);
    setShowCalendar(false);
    setCalendarRange(undefined);
  }

  return (
    <Popover open={open} onOpenChange={changeOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm">
          {rangeLabel(range, from, to)}
          <ChevronDown className="size-3.5" strokeWidth={1.75} />
        </Button>
      </PopoverTrigger>

      <PopoverContent align="end" className="w-fit min-w-56 p-1">
        <div className="space-y-0.5">
          {presets.map((preset) => (
            <button
              key={preset.value}
              type="button"
              onClick={() => choosePreset(preset.value)}
              className="flex h-8 w-full items-center rounded-md px-2 text-left text-sm text-foreground hover:bg-accent"
            >
              {preset.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              setCalendarRange(undefined);
              setShowCalendar(true);
            }}
            className="flex h-8 w-full items-center rounded-md px-2 text-left text-sm text-foreground hover:bg-accent"
          >
            Custom range
          </button>
        </div>
        {showCalendar && (
          <Calendar
            mode="range"
            selected={calendarRange}
            onSelect={chooseCustomRange}
          />
        )}
      </PopoverContent>
    </Popover>
  );
}
