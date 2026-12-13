/**
 * Conditional logic ("logic gates") for questions and blocks.
 *
 * A question, block or page break can carry one rule: show it (or hide it)
 * when all / any of its conditions match earlier answers. On a page break the
 * rule applies to the whole page, which is how forms branch ("if they chose
 * Speaker, show the Speaker page").
 *
 * Shared by the editor, the public form and the server, so the server checks
 * required answers exactly as the respondent saw the form.
 */
import { z } from "zod";
import type { QuestionType } from "@/generated/prisma/enums";
import { isEmpty } from "./utils";

export const CONDITION_OPS = [
  "is",
  "is_not",
  "contains",
  "not_contains",
  "answered",
  "empty",
  "gt",
  "lt",
] as const;
export type ConditionOp = (typeof CONDITION_OPS)[number];

export const ConditionSchema = z.object({
  q: z.string().max(100),
  op: z.enum(CONDITION_OPS),
  value: z.string().max(200),
});

export const LogicSchema = z.object({
  action: z.enum(["show", "hide"]),
  match: z.enum(["all", "any"]),
  conditions: z.array(ConditionSchema).min(1).max(10),
});

export type Condition = z.infer<typeof ConditionSchema>;
export type Logic = z.infer<typeof LogicSchema>;

/** A stored rule (database JSON), or null if missing or malformed. */
export const parseLogic = (value: unknown): Logic | null => {
  const parsed = LogicSchema.safeParse(value);
  return parsed.success ? parsed.data : null;
};

/** Operators that make sense for each answer kind. */
export const OPS_FOR: Record<
  "choice" | "multi" | "number" | "text",
  ConditionOp[]
> = {
  choice: ["is", "is_not", "answered", "empty"],
  multi: ["contains", "not_contains", "answered", "empty"],
  number: ["is", "is_not", "gt", "lt", "answered", "empty"],
  text: ["is", "is_not", "contains", "not_contains", "answered", "empty"],
};

export const OP_LABEL: Record<ConditionOp, string> = {
  is: "is",
  is_not: "is not",
  contains: "contains",
  not_contains: "does not contain",
  answered: "is answered",
  empty: "is empty",
  gt: "is greater than",
  lt: "is less than",
};

export const opNeedsValue = (op: ConditionOp) =>
  op !== "answered" && op !== "empty";

export const answerKind = (type: QuestionType): keyof typeof OPS_FOR =>
  type === "CHECKBOX"
    ? "multi"
    : type === "RADIO" || type === "SELECT" || type === "YES_NO"
      ? "choice"
      : type === "NUMBER" || type === "RATING" || type === "SCALE"
        ? "number"
        : "text";

type Answer = string | string[] | undefined;
const norm = (s: string) => s.trim().toLowerCase();

function test(c: Condition, answer: Answer): boolean {
  if (c.op === "answered") return !isEmpty(answer);
  if (c.op === "empty") return isEmpty(answer);
  if (isEmpty(answer)) return c.op === "is_not" || c.op === "not_contains";

  const values = Array.isArray(answer) ? answer : [answer as string];
  const want = norm(c.value);
  switch (c.op) {
    case "is":
      return values.some((v) => norm(v) === want);
    case "is_not":
      return values.every((v) => norm(v) !== want);
    case "contains":
      return values.some((v) =>
        Array.isArray(answer) ? norm(v) === want : norm(v).includes(want),
      );
    case "not_contains":
      return !values.some((v) =>
        Array.isArray(answer) ? norm(v) === want : norm(v).includes(want),
      );
    case "gt":
    case "lt": {
      const a = Number(values[0]);
      const b = Number(c.value);
      if (!Number.isFinite(a) || !Number.isFinite(b)) return false;
      return c.op === "gt" ? a > b : a < b;
    }
  }
}

type Item = { id: string; type: QuestionType; logic?: Logic | null };

/**
 * Which items are visible for these answers. Goes in form order, so a
 * condition on a hidden question sees it as unanswered, and everything on a
 * hidden page is hidden too.
 */
export function visibleIds(
  items: Item[],
  answers: Record<string, Answer>,
): Set<string> {
  const visible = new Set<string>();
  let pageShown = true;
  for (const item of items) {
    const shown = rulePasses(item.logic, (id) =>
      visible.has(id) ? answers[id] : undefined,
    );
    if (item.type === "PAGE_BREAK") {
      pageShown = shown;
      if (shown) visible.add(item.id);
      continue;
    }
    if (pageShown && shown) visible.add(item.id);
  }
  return visible;
}

function rulePasses(
  logic: Logic | null | undefined,
  answerOf: (id: string) => Answer,
) {
  if (!logic || logic.conditions.length === 0) return true;
  const results = logic.conditions.map((c) => test(c, answerOf(c.q)));
  const matched =
    logic.match === "all" ? results.every(Boolean) : results.some(Boolean);
  return logic.action === "show" ? matched : !matched;
}

/** Point a rule at new question ids (after temporary ids get real ones). */
export function renameLogic(
  logic: Logic | null,
  map: Record<string, string>,
): Logic | null {
  if (!logic) return logic;
  if (!logic.conditions.some((c) => map[c.q])) return logic;
  return {
    ...logic,
    conditions: logic.conditions.map((c) =>
      map[c.q] ? { ...c, q: map[c.q] } : c,
    ),
  };
}

/**
 * Drop conditions that no longer make sense: their question was deleted,
 * moved below this one, or became a layout block. A rule left with no
 * conditions is removed.
 */
export function cleanLogic<
  T extends { id: string; type: QuestionType; logic: Logic | null },
>(questions: T[], isLayout: (t: QuestionType) => boolean): T[] {
  const before = new Set<string>();
  return questions.map((q) => {
    const logic = q.logic;
    let next = logic;
    if (logic) {
      const kept = logic.conditions.filter((c) => before.has(c.q));
      next =
        kept.length === 0
          ? null
          : kept.length === logic.conditions.length
            ? logic
            : { ...logic, conditions: kept };
    }
    if (!isLayout(q.type)) before.add(q.id);
    return next === logic ? q : { ...q, logic: next };
  });
}
