import type { EditableQuestion } from "@/schemas/form.schema";
import {
  type Dispatch,
  type SetStateAction,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

type Snapshot = { title: string; questions: EditableQuestion[] };

/** Edits closer together than this become one undo step (typing). */
const GROUP_MS = 600;
const LIMIT = 100;

/**
 * Undo/redo for the builder's title and questions. Every change is
 * recorded except the ones made here (undo/redo) or marked with
 * `skipNext` (a save swapping in the server's copy).
 */
export function useEditHistory({
  title,
  questions,
  setTitle,
  setQuestions,
}: Snapshot & {
  setTitle: Dispatch<SetStateAction<string>>;
  setQuestions: Dispatch<SetStateAction<EditableQuestion[]>>;
}) {
  const past = useRef<Snapshot[]>([]);
  const future = useRef<Snapshot[]>([]);
  const last = useRef<Snapshot>({ title, questions });
  const lastAt = useRef(0);
  const skip = useRef(false);
  const [counts, setCounts] = useState({ undo: 0, redo: 0 });
  const refresh = () =>
    setCounts({ undo: past.current.length, redo: future.current.length });

  useEffect(() => {
    const current = { title, questions };
    if (current.title === last.current.title && current.questions === last.current.questions) return;
    if (skip.current) {
      skip.current = false;
    } else {
      const now = Date.now();
      if (now - lastAt.current > GROUP_MS) {
        past.current = [...past.current, last.current].slice(-LIMIT);
      }
      lastAt.current = now;
      future.current = [];
      refresh();
    }
    last.current = current;
  }, [title, questions]);

  const go = useCallback(
    (from: { current: Snapshot[] }, to: { current: Snapshot[] }) => {
      const target = from.current.at(-1);
      if (!target) return;
      from.current = from.current.slice(0, -1);
      to.current = [...to.current, last.current];
      skip.current = true;
      lastAt.current = 0;
      setTitle(target.title);
      setQuestions(target.questions);
      refresh();
    },
    [setTitle, setQuestions],
  );

  const undo = useCallback(() => go(past, future), [go]);
  const redo = useCallback(() => go(future, past), [go]);

  /** The next change is not an edit (e.g. the saved copy coming back). */
  const skipNext = useCallback(() => {
    skip.current = true;
  }, []);

  /** Apply a question rewrite (new ids after a save) to every step. */
  const remap = useCallback(
    (fn: (qs: EditableQuestion[]) => EditableQuestion[]) => {
      const map = (s: Snapshot) => ({ ...s, questions: fn(s.questions) });
      past.current = past.current.map(map);
      future.current = future.current.map(map);
    },
    [],
  );

  return {
    undo,
    redo,
    canUndo: counts.undo > 0,
    canRedo: counts.redo > 0,
    skipNext,
    remap,
  };
}
