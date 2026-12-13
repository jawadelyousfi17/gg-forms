"use client";

import { cn } from "cn";
import type { ReactNode } from "react";
import type { getFormStats, StatsRow } from "@/server/actions/form.actions";
import { GlobeIcon, Link as LinkIcon } from "@/components/icons";

type Stats = NonNullable<Awaited<ReturnType<typeof getFormStats>>>;

const pct = (n: number, of: number) =>
  of === 0 ? 0 : Math.round((n / of) * 100);

/** Flag emoji for a two-letter country code. */
const flag = (code: string) =>
  /^[A-Z]{2}$/.test(code)
    ? String.fromCodePoint(...[...code].map((c) => 0x1f1a5 + c.charCodeAt(0)))
    : "🌐";

const countryNames =
  typeof Intl !== "undefined" && "DisplayNames" in Intl
    ? new Intl.DisplayNames(undefined, { type: "region" })
    : null;
const countryName = (code: string) => {
  if (!/^[A-Z]{2}$/.test(code)) return code;
  try {
    return countryNames?.of(code) ?? code;
  } catch {
    return code;
  }
};

const Figure = ({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) => (
  <div className="flex flex-col gap-1">
    <span className="text-sm text-muted-foreground">{label}</span>
    <span className="text-3xl font-semibold tracking-tight tabular-nums">
      {value}
    </span>
    {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
  </div>
);

/** One breakdown (countries, devices…) as rows with a share bar. */
const Breakdown = ({
  title,
  rows,
  total,
  showSubmissions = true,
  label = (r) => r.label,
  limit = 8,
}: {
  title: string;
  rows: StatsRow[];
  total: number;
  showSubmissions?: boolean;
  label?: (r: StatsRow) => ReactNode;
  limit?: number;
}) => {
  const shown = rows.slice(0, limit);
  const rest = rows.length - shown.length;
  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
        <h2 className="text-sm font-semibold text-foreground">{title}</h2>
        <span className="flex gap-4 tabular-nums">
          <span className="w-12 text-right">Visits</span>
          {showSubmissions && <span className="w-16 text-right">Responses</span>}
        </span>
      </div>
      {shown.length === 0 ? (
        <span className="py-6 text-center text-sm text-muted-foreground">
          No data yet
        </span>
      ) : (
        <ul className="flex flex-col gap-1.5">
          {shown.map((r, i) => (
            <li
              key={r.label}
              className="relative flex h-10 items-center gap-3 overflow-hidden rounded-lg bg-foreground/[0.03] px-3 text-sm"
            >
              <div
                className={cn(
                  "absolute inset-y-0 left-0 rounded-lg",
                  i === 0 ? "bg-blue-500/20" : "bg-blue-500/10",
                )}
                style={{ width: `${pct(r.visits, total)}%` }}
              />
              <span
                className={cn(
                  "relative flex min-w-0 flex-1 items-center gap-2 truncate",
                  i === 0 ? "font-semibold" : "text-foreground/85",
                )}
              >
                {label(r)}
              </span>
              <span className="relative flex shrink-0 gap-4 tabular-nums">
                <span className="w-12 text-right">
                  <span className="font-semibold">{r.visits}</span>
                </span>
                {showSubmissions && (
                  <span className="w-16 text-right text-muted-foreground">
                    {r.submissions}
                  </span>
                )}
              </span>
            </li>
          ))}
          {rest > 0 && (
            <li className="pt-1 text-xs text-muted-foreground">
              and {rest} more
            </li>
          )}
        </ul>
      )}
    </section>
  );
};

export const StatsView = ({ stats }: { stats: Stats }) => {
  const visits = stats.trackedVisits;
  const conversion = pct(stats.totalSubmissions, stats.totalVisits);
  const top = stats.countries[0];

  return (
    <main data-full-width className="mx-auto flex max-w-3xl flex-col gap-8">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Stats</h1>
        <span className="text-sm text-muted-foreground">
          {stats.title || "Untitled"}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-6 border-b border-border/70 pb-8 md:grid-cols-4">
        <Figure label="Visits" value={String(stats.totalVisits)} />
        <Figure label="Responses" value={String(stats.totalSubmissions)} />
        <Figure
          label="Response rate"
          value={stats.totalVisits ? `${conversion}%` : "—"}
        />
        <Figure
          label="Top country"
          value={top ? `${flag(top.label)} ${top.label}` : "—"}
          hint={top ? countryName(top.label) : undefined}
        />
      </div>

      {visits === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed px-6 py-16 text-center">
          <GlobeIcon className="size-6 text-blue-500" />
          <span className="font-semibold">No visitor details yet</span>
          <span className="max-w-sm text-sm text-muted-foreground">
            Countries, devices and browsers are recorded from now on, each
            time someone opens the live form.
          </span>
        </div>
      ) : (
        <>
          <div className="grid gap-x-10 gap-y-10 md:grid-cols-2">
            <Breakdown
              title="Countries"
              rows={stats.countries}
              total={visits}
              label={(r) => (
                <>
                  <span className="text-base leading-none">{flag(r.label)}</span>
                  <span className="truncate">{countryName(r.label)}</span>
                </>
              )}
            />
            <Breakdown title="Devices" rows={stats.devices} total={visits} />
            <Breakdown title="Operating systems" rows={stats.os} total={visits} />
            <Breakdown title="Browsers" rows={stats.browsers} total={visits} />
            <Breakdown
              title="Sources"
              rows={stats.referrers}
              total={visits}
              showSubmissions={false}
              label={(r) => (
                <>
                  <LinkIcon className="size-3.5 shrink-0 text-muted-foreground" />
                  <span className="truncate">{r.label}</span>
                </>
              )}
            />
          </div>
          <p className="text-xs text-muted-foreground">
            Based on {visits} {visits === 1 ? "visit" : "visits"} recorded
            {stats.firstTracked
              ? ` since ${stats.firstTracked.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })}`
              : ""}
            . Country comes from your host&apos;s location header when there
            is one, otherwise from the visitor&apos;s browser language.
          </p>
        </>
      )}
    </main>
  );
};

export default StatsView;
