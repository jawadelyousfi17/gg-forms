"use client";

import { cn } from "cn";
import type { FormResponse } from "@/types/forms.types";
import { RATING_MAX, SCALE_MAX, SCALE_MIN } from "../field-types";
import { Star } from "@/components/icons";
import { useState } from "react";
import { SubmissionDetails } from "../form-submissions/SubmissionDetails";

type Question = FormResponse["questions"][number];
type Submission = FormResponse["submissions"][number];
type Answer = Submission["answers"][number];


const pct = (n: number, of: number) => (of === 0 ? 0 : Math.round((n / of) * 100));
const fmt = (n: number) =>
  Number.isInteger(n) ? String(n) : n.toFixed(1).replace(/\.0$/, "");

/** The values one answer holds, as strings. */
const valuesOf = (a: Answer): string[] => {
  if (Array.isArray(a.valueJson)) return (a.valueJson as unknown[]).map(String);
  if (a.valueNumber !== null && a.valueNumber !== undefined)
    return [fmt(Number(a.valueNumber))];
  return a.value ? [a.value] : [];
};

/** Answers per question id, skipping empty ones. */
function groupAnswers(submissions: Submission[]) {
  const by = new Map<string, Answer[]>();
  for (const s of submissions)
    for (const a of s.answers) {
      if (valuesOf(a).length === 0) continue;
      const list = by.get(a.questionId) ?? [];
      list.push(a);
      by.set(a.questionId, list);
    }
  return by;
}

// ---------------------------------------------------------------- pieces

/** One option as a tall bar: the fill shows its share, text sits inside. */
const Bar = ({
  label,
  count,
  total,
  top,
}: {
  label: string;
  count: number;
  total: number;
  top: boolean;
}) => {
  const share = pct(count, total);
  return (
    <div className="relative flex h-12 items-center overflow-hidden rounded-xl bg-foreground/[0.04]">
      <div
        className={cn(
          "absolute inset-y-0 left-0 rounded-xl transition-[width] duration-500",
          top && count > 0 ? "bg-blue-500/25" : "bg-blue-500/12",
        )}
        style={{ width: `${share}%` }}
      />
      <span
        className={cn(
          "relative min-w-0 flex-1 truncate px-4 text-sm",
          top && count > 0 ? "font-semibold" : "font-medium text-foreground/85",
        )}
      >
        {label}
      </span>
      <span className="relative shrink-0 px-4 text-sm tabular-nums text-muted-foreground">
        <span className="font-semibold text-foreground">{count}</span>
        <span className="ml-2">{share}%</span>
      </span>
    </div>
  );
};

type ChoiceRow = { label: string; count: number };

/**
 * Option counts, biggest first. The total is people for checkboxes (they
 * can pick several), else answers.
 */
function countChoices(options: string[], answers: Answer[], multi: boolean) {
  const counts = new Map(options.map((o) => [o, 0]));
  for (const a of answers)
    for (const v of valuesOf(a)) counts.set(v, (counts.get(v) ?? 0) + 1);
  const rows: ChoiceRow[] = [...counts.entries()]
    .map(([label, count]) => ({ label, count }))
    .sort((x, y) => y.count - x.count);
  const total = multi
    ? answers.length
    : rows.reduce((sum, r) => sum + r.count, 0);
  return { rows, total, max: rows[0]?.count ?? 0 };
}

/** Option counts as horizontal bars. */
const ChoiceBars = ({ rows, total, max }: ReturnType<typeof countChoices>) => (
  <div className="flex flex-col gap-2">
    {rows.map((r) => (
      <Bar
        key={r.label}
        label={r.label}
        count={r.count}
        total={total}
        top={r.count === max}
      />
    ))}
  </div>
);

/** Shades of the accent (emerald), darkest for the biggest option. */
const SHADES = [
  "#047857",
  "#10b981",
  "#34d399",
  "#6ee7b7",
  "#a7f3d0",
  "#064e3b",
  "#059669",
  "#d1fae5",
];

/** Option counts as a donut with a legend beside it. */
const ChoiceDonut = ({ rows, total }: ReturnType<typeof countChoices>) => {
  const sum = rows.reduce((s, r) => s + r.count, 0);
  const R = 60;
  const C = 2 * Math.PI * R;
  // Where each slice starts along the ring.
  const starts = rows.map((_, i) =>
    rows.slice(0, i).reduce((acc, r) => acc + (sum ? (r.count / sum) * C : 0), 0),
  );
  return (
    <div className="flex flex-col items-center gap-8 sm:flex-row sm:items-center">
      <div className="relative size-44 shrink-0">
        <svg viewBox="0 0 160 160" className="size-full -rotate-90">
          <circle
            cx="80"
            cy="80"
            r={R}
            fill="none"
            strokeWidth="22"
            className="stroke-foreground/[0.05]"
          />
          {rows.map((r, i) => {
            if (r.count === 0 || sum === 0) return null;
            const len = (r.count / sum) * C;
            return (
              <circle
                key={r.label}
                cx="80"
                cy="80"
                r={R}
                fill="none"
                strokeWidth="22"
                stroke={SHADES[i % SHADES.length]}
                strokeDasharray={`${Math.max(len - 1.5, 0.5)} ${C}`}
                strokeDashoffset={-starts[i]}
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-semibold tracking-tight tabular-nums">
            {pct(rows[0]?.count ?? 0, total)}%
          </span>
          <span className="max-w-24 truncate text-xs text-muted-foreground">
            {rows[0]?.label}
          </span>
        </div>
      </div>
      <ul className="flex w-full min-w-0 flex-1 flex-col gap-1">
        {rows.map((r, i) => (
          <li
            key={r.label}
            className="flex h-9 items-center gap-3 rounded-lg px-3 text-sm odd:bg-foreground/[0.03]"
          >
            <span
              className="size-2.5 shrink-0 rounded-full"
              style={{
                background: r.count ? SHADES[i % SHADES.length] : undefined,
              }}
            />
            <span
              className={cn(
                "min-w-0 flex-1 truncate",
                i === 0 && r.count > 0 ? "font-semibold" : "text-foreground/85",
              )}
            >
              {r.label}
            </span>
            <span className="shrink-0 tabular-nums text-muted-foreground">
              <span className="font-semibold text-foreground">{r.count}</span>
              <span className="ml-2">{pct(r.count, total)}%</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};

/** Bars / chart switch shown beside a choice question: plain words. */
const ViewSwitch = ({
  view,
  onChange,
}: {
  view: "bars" | "chart";
  onChange: (v: "bars" | "chart") => void;
}) => (
  <div className="flex items-center gap-3 text-sm">
    {(
      [
        ["bars", "Bars"],
        ["chart", "Chart"],
      ] as const
    ).map(([v, label]) => (
      <button
        key={v}
        type="button"
        aria-pressed={view === v}
        onClick={() => onChange(v)}
        className={cn(
          "transition-colors",
          view === v
            ? "font-semibold text-foreground"
            : "text-muted-foreground hover:text-foreground",
        )}
      >
        {label}
      </button>
    ))}
  </div>
);

/** Vertical columns for numeric scales (rating 1–5, scale 0–10). */
const Columns = ({
  values,
  answers,
}: {
  values: number[];
  answers: Answer[];
}) => {
  const counts = new Map(values.map((v) => [v, 0]));
  for (const a of answers) {
    const n = Number(valuesOf(a)[0]);
    if (counts.has(n)) counts.set(n, counts.get(n)! + 1);
  }
  const max = Math.max(1, ...counts.values());
  return (
    <div className="flex h-40 items-end gap-1.5">
      {values.map((v) => {
        const c = counts.get(v)!;
        return (
          <div key={v} className="flex flex-1 flex-col items-center gap-1.5">
            <span className="text-xs tabular-nums text-muted-foreground">
              {c > 0 ? c : ""}
            </span>
            <div className="flex h-28 w-full items-end">
              <div
                className={cn(
                  "w-full rounded-md transition-[height] duration-500",
                  c === max && c > 0 ? "bg-blue-500" : "bg-blue-500/35",
                  c === 0 && "bg-foreground/[0.06]",
                )}
                style={{ height: c === 0 ? 4 : `${(c / max) * 100}%` }}
              />
            </div>
            <span className="text-xs font-medium tabular-nums">{v}</span>
          </div>
        );
      })}
    </div>
  );
};

const Figure = ({ label, value }: { label: string; value: string }) => (
  <div className="flex flex-col gap-0.5">
    <span className="text-xs text-muted-foreground">{label}</span>
    <span className="text-xl font-semibold tracking-tight tabular-nums">
      {value}
    </span>
  </div>
);

/** Text-like answers: how many, plus the most recent ones. */
const RecentAnswers = ({
  answers,
  onOpen,
}: {
  answers: Answer[];
  onOpen: (submissionId: string) => void;
}) => {
  const recent = answers.slice(0, 5);
  if (recent.length === 0) return null;
  return (
    <ul className="flex flex-col gap-1.5">
      {recent.map((a) => (
        <li key={a.id}>
          <button
            type="button"
            onClick={() => onOpen(a.submissionId)}
            title="Open this submission"
            className="w-full truncate rounded-xl bg-foreground/[0.04] px-4 py-3 text-left text-sm text-foreground/85 transition-colors hover:bg-blue-500/10 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            {valuesOf(a).join(", ")}
          </button>
        </li>
      ))}
      {answers.length > recent.length && (
        <li className="pt-2 text-xs text-muted-foreground">
          and {answers.length - recent.length} more in Submissions
        </li>
      )}
    </ul>
  );
};

// ---------------------------------------------------------------- question

const QuestionInsight = ({
  question,
  answers,
  submissions,
  onOpen,
}: {
  question: Question;
  answers: Answer[];
  submissions: number;
  onOpen: (submissionId: string) => void;
}) => {
  const [view, setView] = useState<"bars" | "chart">("bars");
  const choiceOptions = CHOICE_TYPES.has(question.type)
    ? question.type === "YES_NO"
      ? ["Yes", "No"]
      : question.options.map((o) => o.label)
    : null;

  const numbers = answers
    .map((a) => Number(valuesOf(a)[0]))
    .filter((n) => Number.isFinite(n));
  const avg = numbers.length
    ? numbers.reduce((s, n) => s + n, 0) / numbers.length
    : 0;

  let body: React.ReactNode;
  switch (question.type) {
    case "RADIO":
    case "SELECT":
    case "CHECKBOX":
    case "YES_NO": {
      const counted = countChoices(
        choiceOptions ?? [],
        answers,
        question.type === "CHECKBOX",
      );
      body =
        view === "chart" ? (
          <ChoiceDonut {...counted} />
        ) : (
          <ChoiceBars {...counted} />
        );
      break;
    }
    case "RATING":
      body = (
        <div className="flex flex-col gap-5">
          <div className="flex items-center gap-2">
            <span className="text-3xl font-semibold tracking-tight tabular-nums">
              {numbers.length ? fmt(avg) : "—"}
            </span>
            <span className="text-muted-foreground">/ {RATING_MAX}</span>
            <span className="ml-1 flex gap-0.5">
              {Array.from({ length: RATING_MAX }, (_, i) => (
                <Star
                  key={i}
                  weight="fill"
                  className={cn(
                    "size-4",
                    i < Math.round(avg) ? "text-amber-400" : "text-foreground/10",
                  )}
                />
              ))}
            </span>
          </div>
          <Columns
            values={Array.from({ length: RATING_MAX }, (_, i) => i + 1)}
            answers={answers}
          />
        </div>
      );
      break;
    case "SCALE":
      body = (
        <div className="flex flex-col gap-5">
          <Figure label="Average" value={numbers.length ? fmt(avg) : "—"} />
          <Columns
            values={Array.from(
              { length: SCALE_MAX - SCALE_MIN + 1 },
              (_, i) => SCALE_MIN + i,
            )}
            answers={answers}
          />
        </div>
      );
      break;
    case "NUMBER":
      body = (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-3 gap-4">
            <Figure label="Average" value={numbers.length ? fmt(avg) : "—"} />
            <Figure
              label="Lowest"
              value={numbers.length ? fmt(Math.min(...numbers)) : "—"}
            />
            <Figure
              label="Highest"
              value={numbers.length ? fmt(Math.max(...numbers)) : "—"}
            />
          </div>
          <RecentAnswers answers={answers} onOpen={onOpen} />
        </div>
      );
      break;
    default:
      body = <RecentAnswers answers={answers} onOpen={onOpen} />;
  }

  return (
    <section className="flex flex-col gap-5 py-8">
      <div className="flex items-start justify-between gap-4">
        <h3 className="min-w-0 pt-1 font-semibold">
          {question.label || "Untitled question"}
          {question.deletedAt && (
            <span className="ml-2 text-xs font-normal text-muted-foreground">
              (deleted)
            </span>
          )}
        </h3>
        <div className="flex shrink-0 items-center gap-5">
          <span className="text-sm text-muted-foreground tabular-nums">
            {answers.length} of {submissions} answered
          </span>
          {choiceOptions && answers.length > 0 && (
            <ViewSwitch view={view} onChange={setView} />
          )}
        </div>
      </div>
      {answers.length === 0 ? (
        <span className="text-sm text-muted-foreground">No answers yet.</span>
      ) : (
        body
      )}
    </section>
  );
};

// ---------------------------------------------------------------- page

/** Questions answered by picking from options; shown first. */
const CHOICE_TYPES = new Set<Question["type"]>([
  "RADIO",
  "SELECT",
  "CHECKBOX",
  "YES_NO",
]);

export const InsightsView = ({ form }: { form: FormResponse }) => {
  const byQuestion = groupAnswers(form.submissions);
  // Questions with options first, then the rest; form order within each.
  const ordered = [
    ...form.questions.filter((q) => CHOICE_TYPES.has(q.type)),
    ...form.questions.filter((q) => !CHOICE_TYPES.has(q.type)),
  ];
  const [openId, setOpenId] = useState<string | null>(null);
  const open = openId
    ? (form.submissions.find((s) => s.id === openId) ?? null)
    : null;

  return (
    <main data-full-width className="mx-auto flex max-w-3xl flex-col">
      <div className="flex flex-col gap-1 pb-8">
        <h1 className="text-2xl font-semibold tracking-tight">Insights</h1>
        <span className="text-sm text-muted-foreground">
          {form.title || "Untitled"} · {form.total}{" "}
          {form.total === 1 ? "submission" : "submissions"}
        </span>
      </div>

      {form.total === 0 ? (
        <div className="flex flex-col items-center gap-1 rounded-2xl border border-dashed px-6 py-16 text-center">
          <span className="font-semibold">No submissions yet</span>
          <span className="text-muted-foreground">
            Charts appear here once people answer the form.
          </span>
        </div>
      ) : (
        <>
          <div className="flex flex-col">
            {ordered.map((q) => (
              <QuestionInsight
                key={q.id}
                question={q}
                answers={byQuestion.get(q.id) ?? []}
                submissions={form.total}
                onOpen={setOpenId}
              />
            ))}
          </div>
        </>
      )}
      <SubmissionDetails
        form={form}
        questions={form.questions}
        answers={open}
        setAnswers={(a) => setOpenId(a?.id ?? null)}
        setDeleted={() => {}}
        canDelete={false}
      />
    </main>
  );
};

export default InsightsView;
