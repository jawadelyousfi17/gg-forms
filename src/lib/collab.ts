/**
 * Live collaboration model, shared by the browser and the server.
 *
 * Every editor keeps a "shadow" copy of the last state it shared. Local edits
 * are turned into small operations by diffing the local state against that
 * shadow, so the editor's existing setters do not need to know about
 * collaboration. Conflicts resolve last-writer-wins per question field, which
 * means two people can edit different questions (or different fields of the
 * same question) at the same time without overwriting each other.
 */
import type { EditableQuestion } from "@/schemas/form.schema";
import { renameLogic } from "./logic";

export type CollabState = { title: string; questions: EditableQuestion[] };

type QuestionFields = Omit<EditableQuestion, "id">;

export type CollabOp =
  | { t: "title"; v: string }
  | { t: "upsert"; q: EditableQuestion; after: string | null }
  | { t: "patch"; id: string; f: Partial<QuestionFields> }
  | { t: "delete"; id: string }
  | { t: "order"; ids: string[] }
  /** Ids assigned by the database after a save (temporary id -> real id). */
  | { t: "rename"; map: Record<string, string> }
  /** Cover/icon changed (already saved; only shown, not part of the state). */
  | { t: "look"; cover: string | null; icon: string | null };

export type Peer = {
  clientId: string;
  userId: string;
  name: string;
  color: string;
  /** Question id being edited, "title", or null. */
  focus: string | null;
};

/** Messages pushed from the server over the event stream. */
export type CollabServerEvent =
  | { type: "init"; clientId: string; state: CollabState | null; peers: Peer[] }
  | { type: "ops"; from: string; ops: CollabOp[] }
  | { type: "peers"; peers: Peer[] }
  | { type: "saved"; from: string; name: string; state: CollabState };

/** Bodies the browser posts to the server (plus its clientId). */
export type CollabClientMessage =
  | { kind: "ops"; ops: CollabOp[] }
  | { kind: "seed"; state: CollabState }
  | { kind: "focus"; focus: string | null }
  | { kind: "saved"; state: CollabState };

const FIELDS: (keyof QuestionFields)[] = [
  "label",
  "type",
  "required",
  "placeholder",
  "options",
  "logic",
];

const sameField = (a: unknown, b: unknown) =>
  Array.isArray(a) && Array.isArray(b)
    ? a.length === b.length && a.every((v, i) => v === b[i])
    : a !== null && typeof a === "object"
      ? JSON.stringify(a) === JSON.stringify(b)
      : a === b;

/** Operations that turn `from` into `to`. */
export function diffState(from: CollabState, to: CollabState): CollabOp[] {
  const ops: CollabOp[] = [];
  if (from.title !== to.title) ops.push({ t: "title", v: to.title });

  const toIds = new Set(to.questions.map((q) => q.id));
  const fromById = new Map(from.questions.map((q) => [q.id, q]));

  for (const q of from.questions)
    if (!toIds.has(q.id)) ops.push({ t: "delete", id: q.id });

  to.questions.forEach((q, i) => {
    const before = fromById.get(q.id);
    if (!before) {
      ops.push({ t: "upsert", q, after: i > 0 ? to.questions[i - 1].id : null });
      return;
    }
    const f: Partial<QuestionFields> = {};
    for (const key of FIELDS)
      if (!sameField(before[key], q[key]))
        (f as Record<string, unknown>)[key] = q[key];
    if (Object.keys(f).length > 0) ops.push({ t: "patch", id: q.id, f });
  });

  const kept = from.questions.filter((q) => toIds.has(q.id)).map((q) => q.id);
  const keptInTo = to.questions
    .filter((q) => fromById.has(q.id))
    .map((q) => q.id);
  if (kept.some((id, i) => id !== keptInTo[i]))
    ops.push({ t: "order", ids: to.questions.map((q) => q.id) });

  return ops;
}

function applyOne(state: CollabState, op: CollabOp): CollabState {
  const qs = state.questions;
  switch (op.t) {
    case "title":
      return { ...state, title: op.v };
    case "upsert": {
      const rest = qs.filter((q) => q.id !== op.q.id);
      const at = op.after ? rest.findIndex((q) => q.id === op.after) + 1 : 0;
      const index = op.after && at === 0 ? rest.length : at;
      return {
        ...state,
        questions: [...rest.slice(0, index), op.q, ...rest.slice(index)],
      };
    }
    case "patch":
      return {
        ...state,
        questions: qs.map((q) => (q.id === op.id ? { ...q, ...op.f } : q)),
      };
    case "delete":
      return { ...state, questions: qs.filter((q) => q.id !== op.id) };
    case "order": {
      const rank = new Map(op.ids.map((id, i) => [id, i]));
      // Questions the sender did not know about yet keep their relative spot
      // at the end instead of disappearing.
      const known = qs.filter((q) => rank.has(q.id));
      const unknown = qs.filter((q) => !rank.has(q.id));
      known.sort((a, b) => rank.get(a.id)! - rank.get(b.id)!);
      return { ...state, questions: [...known, ...unknown] };
    }
    case "look":
      return state;
    case "rename":
      return {
        ...state,
        questions: qs.map((q) => ({
          ...q,
          id: op.map[q.id] ?? q.id,
          logic: renameLogic(q.logic, op.map),
        })),
      };
  }
}

export function applyOps(state: CollabState, ops: CollabOp[]): CollabState {
  return ops.reduce(applyOne, state);
}

const PEER_COLORS = [
  "#e11d48",
  "#2563eb",
  "#16a34a",
  "#d97706",
  "#9333ea",
  "#0891b2",
  "#db2777",
  "#65a30d",
];

export function colorFor(userId: string) {
  let hash = 0;
  for (const ch of userId) hash = (hash * 31 + ch.charCodeAt(0)) | 0;
  return PEER_COLORS[Math.abs(hash) % PEER_COLORS.length];
}
