"use client";

import { useState } from "react";
import { cn } from "cn";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Branch, Plus, Trash } from "@/components/icons";
import type { EditableQuestion } from "@/schemas/form.schema";
import {
  answerKind,
  type Condition,
  type ConditionOp,
  type Logic,
  OP_LABEL,
  opNeedsValue,
  OPS_FOR,
} from "@/lib/logic";
import { CHOICE_TYPE } from "@/types/forms.types";
import { RATING_MAX, SCALE_MAX, SCALE_MIN, YES_NO_VALUES } from "../field-types";
import { TYPE_INFO } from "../field-types";

/** Fixed answers to pick from, when the question has them. */
const choicesFor = (q: EditableQuestion): string[] | null => {
  if (CHOICE_TYPE.includes(q.type))
    return q.options.map((o) => o.trim()).filter(Boolean);
  if (q.type === "YES_NO") return [...YES_NO_VALUES];
  if (q.type === "RATING")
    return Array.from({ length: RATING_MAX }, (_, i) => String(i + 1));
  if (q.type === "SCALE")
    return Array.from({ length: SCALE_MAX - SCALE_MIN + 1 }, (_, i) =>
      String(SCALE_MIN + i),
    );
  return null;
};

const titleOf = (q: EditableQuestion, i: number) =>
  q.label.trim() || `Untitled question ${i + 1}`;

const newCondition = (q: EditableQuestion): Condition => {
  const op = OPS_FOR[answerKind(q.type)][0];
  return { q: q.id, op, value: choicesFor(q)?.[0] ?? "" };
};

/** One line in plain words, for the chip on the question card. */
export const describeLogic = (
  logic: Logic,
  questions: EditableQuestion[],
): string => {
  const first = logic.conditions[0];
  const index = questions.findIndex((q) => q.id === first.q);
  const q = questions[index];
  const name = q ? `"${titleOf(q, index)}"` : "an earlier question";
  const rest =
    logic.conditions.length > 1
      ? ` ${logic.match === "all" ? "and" : "or"} ${logic.conditions.length - 1} more`
      : "";
  const value = opNeedsValue(first.op) ? ` "${first.value}"` : "";
  return `${logic.action === "show" ? "Shown" : "Hidden"} if ${name} ${OP_LABEL[first.op]}${value}${rest}`;
};

export const LogicEditor = ({
  open,
  onOpenChange,
  question,
  earlier,
  onSave,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  question: EditableQuestion;
  /** Questions above this one (layout blocks excluded). */
  earlier: EditableQuestion[];
  onSave: (logic: Logic | null) => void;
}) => {
  const [draft, setDraft] = useState<Logic | null>(question.logic);
  // Start from the saved rule each time the dialog opens.
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open)
      setDraft(
        question.logic ??
          (earlier.length > 0
            ? {
                action: "show",
                match: "all",
                conditions: [newCondition(earlier[earlier.length - 1])],
              }
            : null),
      );
  }

  const isPage = question.type === "PAGE_BREAK";
  const subject = isPage
    ? "this page"
    : question.type === "HEADING" ||
        question.type === "PARAGRAPH" ||
        question.type === "IMAGE"
      ? "this block"
      : "this question";

  const setCondition = (i: number, next: Condition) =>
    setDraft((d) =>
      d
        ? {
            ...d,
            conditions: d.conditions.map((c, j) => (j === i ? next : c)),
          }
        : d,
    );

  const valid =
    draft &&
    draft.conditions.length > 0 &&
    draft.conditions.every(
      (c) => !opNeedsValue(c.op) || c.value.trim().length > 0,
    );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-0 overflow-hidden bg-background p-0 sm:max-w-2xl">
        <div className="flex items-start gap-3 border-b px-6 py-5">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-300">
            <Branch className="size-[18px]" />
          </span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <DialogTitle className="text-base font-semibold">Logic</DialogTitle>
            <DialogDescription className="truncate">
              Decide when respondents see{" "}
              <span className="font-medium text-foreground">
                {isPage
                  ? question.label.trim() || "this page"
                  : question.label.trim() || subject}
              </span>
              {isPage && " and everything on it"}.
            </DialogDescription>
          </div>
        </div>

        {earlier.length === 0 || !draft ? (
          <div className="flex flex-col items-center gap-2 px-6 py-12 text-center">
            <Branch className="size-6 text-muted-foreground" />
            <span className="font-medium">No earlier questions</span>
            <span className="max-w-sm text-muted-foreground">
              Logic looks at answers given before {subject}. Add a question
              above it first.
            </span>
          </div>
        ) : (
          <div className="flex flex-col gap-4 px-6 py-5">
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <Segment
                value={draft.action}
                onChange={(action) => setDraft({ ...draft, action })}
                options={[
                  { value: "show", label: "Show" },
                  { value: "hide", label: "Hide" },
                ]}
              />
              <span className="text-muted-foreground">{subject} when</span>
              {draft.conditions.length > 1 ? (
                <>
                  <Segment
                    value={draft.match}
                    onChange={(match) => setDraft({ ...draft, match })}
                    options={[
                      { value: "all", label: "all" },
                      { value: "any", label: "any" },
                    ]}
                  />
                  <span className="text-muted-foreground">
                    of these are true
                  </span>
                </>
              ) : (
                <span className="text-muted-foreground">this is true</span>
              )}
            </div>

            <ol className="flex flex-col gap-2">
              {draft.conditions.map((c, i) => (
                <li key={i} className="flex flex-col gap-2">
                  {i > 0 && (
                    <span className="pl-3 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                      {draft.match === "all" ? "and" : "or"}
                    </span>
                  )}
                  <ConditionRow
                    condition={c}
                    earlier={earlier}
                    onChange={(next) => setCondition(i, next)}
                    onRemove={
                      draft.conditions.length > 1
                        ? () =>
                            setDraft({
                              ...draft,
                              conditions: draft.conditions.filter(
                                (_, j) => j !== i,
                              ),
                            })
                        : undefined
                    }
                  />
                </li>
              ))}
            </ol>

            {draft.conditions.length < 10 && (
              <button
                type="button"
                onClick={() =>
                  setDraft({
                    ...draft,
                    conditions: [
                      ...draft.conditions,
                      newCondition(earlier[earlier.length - 1]),
                    ],
                  })
                }
                className="flex h-9 w-fit items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <Plus className="size-4" /> Add condition
              </button>
            )}
          </div>
        )}

        <div className="flex items-center gap-2 border-t bg-background px-6 py-4">
          {question.logic && (
            <Button
              variant="ghost"
              className="text-destructive hover:bg-destructive/10 hover:text-destructive"
              onClick={() => {
                onSave(null);
                onOpenChange(false);
              }}
            >
              <Trash /> Remove logic
            </Button>
          )}
          <div className="ml-auto flex gap-2">
            <Button variant="ghost" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button
              disabled={!valid}
              onClick={() => {
                onSave(draft);
                onOpenChange(false);
              }}
            >
              Save logic
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

const Segment = <T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) => (
  <div className="inline-flex rounded-lg border p-0.5">
    {options.map((o) => (
      <button
        key={o.value}
        type="button"
        aria-pressed={value === o.value}
        onClick={() => onChange(o.value)}
        className={cn(
          "rounded-md px-2.5 py-1 text-sm font-medium transition-colors",
          value === o.value
            ? "bg-foreground text-background"
            : "text-muted-foreground hover:text-foreground",
        )}
      >
        {o.label}
      </button>
    ))}
  </div>
);

const ConditionRow = ({
  condition,
  earlier,
  onChange,
  onRemove,
}: {
  condition: Condition;
  earlier: EditableQuestion[];
  onChange: (c: Condition) => void;
  onRemove?: () => void;
}) => {
  const index = earlier.findIndex((q) => q.id === condition.q);
  const source = earlier[index] ?? earlier[earlier.length - 1];
  const ops = OPS_FOR[answerKind(source.type)];
  const choices = choicesFor(source);

  return (
    <div className="grid grid-cols-1 gap-2 rounded-xl border bg-muted/30 p-2 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1.2fr)_auto]">
      <Select
        value={source.id}
        onValueChange={(id) => {
          const q = earlier.find((e) => e.id === id)!;
          onChange(newCondition(q));
        }}
      >
        <SelectTrigger className="h-9 w-full bg-background">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {earlier.map((q, i) => {
            const Icon = TYPE_INFO[q.type].icon;
            return (
              <SelectItem key={q.id} value={q.id}>
                <Icon className="size-4 text-muted-foreground" />
                <span className="truncate">{titleOf(q, i)}</span>
              </SelectItem>
            );
          })}
        </SelectContent>
      </Select>

      <Select
        value={condition.op}
        onValueChange={(op) =>
          onChange({ ...condition, op: op as ConditionOp })
        }
      >
        <SelectTrigger className="h-9 w-full bg-background">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {ops.map((op) => (
            <SelectItem key={op} value={op}>
              {OP_LABEL[op]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {!opNeedsValue(condition.op) ? (
        <span className="hidden sm:block" />
      ) : choices && condition.op !== "gt" && condition.op !== "lt" ? (
        <Select
          value={condition.value || undefined}
          onValueChange={(value) => onChange({ ...condition, value })}
        >
          <SelectTrigger className="h-9 w-full bg-background">
            <SelectValue placeholder="Pick an answer" />
          </SelectTrigger>
          <SelectContent>
            {choices.map((c) => (
              <SelectItem key={c} value={c}>
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : (
        <input
          value={condition.value}
          maxLength={200}
          inputMode={
            answerKind(source.type) === "number" ? "decimal" : undefined
          }
          placeholder={
            answerKind(source.type) === "number" ? "A number" : "Some text"
          }
          onChange={(e) => onChange({ ...condition, value: e.target.value })}
          className="h-9 w-full rounded-lg border bg-background px-3 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/20"
        />
      )}

      {onRemove ? (
        <Button
          variant="ghost"
          size="icon"
          aria-label="Remove condition"
          onClick={onRemove}
          className="size-9 text-muted-foreground"
        >
          <Trash />
        </Button>
      ) : (
        <span className="hidden size-9 sm:block" />
      )}
    </div>
  );
};
