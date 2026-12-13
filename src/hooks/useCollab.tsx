"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import {
  applyOps,
  diffState,
  type CollabClientMessage,
  type CollabOp,
  type CollabServerEvent,
  type CollabState,
  type Peer,
} from "@/lib/collab";
import type { EditableQuestion } from "@/schemas/form.schema";

type Status = "connecting" | "live" | "offline";

const SEND_DELAY_MS = 40;

/**
 * Keeps the editor's title and questions in sync with everyone else editing
 * the same form, and tracks who is here and what they are editing.
 *
 * It watches the local state and broadcasts what changed, so the editor's own
 * setters stay unaware of collaboration.
 */
export function useCollab({
  formId,
  title,
  setTitle,
  questions,
  setQuestions,
  onRemoteSaved,
  onRemoteLook,
}: {
  formId: string;
  title: string;
  setTitle: (t: string) => void;
  questions: EditableQuestion[];
  setQuestions: (
    q: EditableQuestion[] | ((prev: EditableQuestion[]) => EditableQuestion[]),
  ) => void;
  onRemoteSaved: (state: CollabState, by: string) => void;
  onRemoteLook: (look: { cover: string | null; icon: string | null }) => void;
}) {
  const [peers, setPeers] = useState<Peer[]>([]);
  const [status, setStatus] = useState<Status>("connecting");
  const [clientId, setClientId] = useState<string | null>(null);

  const local = useRef<CollabState>({ title, questions });

  /** Last state known to be shared with the room. */
  const shadow = useRef<CollabState | null>(null);
  const clientIdRef = useRef<string | null>(null);
  const outbox = useRef<CollabOp[]>([]);
  const flushTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  /** Posts go out one after another so the server sees ops in order. */
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  const onRemoteSavedRef = useRef(onRemoteSaved);
  const onRemoteLookRef = useRef(onRemoteLook);

  // Event handlers read the latest render's values through these refs.
  useLayoutEffect(() => {
    local.current = { title, questions };
    onRemoteSavedRef.current = onRemoteSaved;
    onRemoteLookRef.current = onRemoteLook;
  });

  const post = useCallback(
    (message: CollabClientMessage) => {
      const id = clientIdRef.current;
      if (!id) return;
      const body = JSON.stringify({ ...message, clientId: id });
      queue.current = queue.current
        .then(() =>
          fetch(`/api/forms/${formId}/collab`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body,
            keepalive: true,
          }),
        )
        .catch(() => setStatus("offline"));
    },
    [formId],
  );

  const flush = useCallback(() => {
    flushTimer.current = null;
    if (outbox.current.length === 0) return;
    const ops = outbox.current;
    outbox.current = [];
    post({ kind: "ops", ops });
  }, [post]);

  const send = useCallback(
    (ops: CollabOp[]) => {
      if (ops.length === 0) return;
      outbox.current.push(...ops);
      if (!flushTimer.current)
        flushTimer.current = setTimeout(flush, SEND_DELAY_MS);
    },
    [flush],
  );

  /** Apply remote ops to both our shadow and the visible editor state. */
  const applyRemote = useCallback(
    (ops: CollabOp[]) => {
      for (const op of ops)
        if (op.t === "look")
          onRemoteLookRef.current({ cover: op.cover, icon: op.icon });
      if (shadow.current) shadow.current = applyOps(shadow.current, ops);
      const next = applyOps(local.current, ops);
      local.current = next;
      if (ops.some((op) => op.t === "title")) setTitle(next.title);
      setQuestions((prev) => applyOps({ title: "", questions: prev }, ops).questions);
    },
    [setQuestions, setTitle],
  );

  // Connect to the room.
  useEffect(() => {
    const source = new EventSource(`/api/forms/${formId}/collab`);

    source.onmessage = (e) => {
      const event = JSON.parse(e.data) as CollabServerEvent;

      if (event.type === "init") {
        clientIdRef.current = event.clientId;
        setClientId(event.clientId);
        setPeers(event.peers);
        setStatus("live");

        if (!event.state) {
          // First one here: our copy (fresh from the database plus any edits
          // made while offline) becomes the room's state.
          shadow.current = local.current;
          post({ kind: "seed", state: local.current });
          return;
        }

        // Join (or rejoin) the room's state, then replay any edits we made
        // that the room has not seen yet, e.g. while the connection was down.
        const pending = shadow.current
          ? diffState(shadow.current, local.current)
          : [];
        shadow.current = event.state;
        const merged = applyOps(event.state, pending);
        local.current = merged;
        setTitle(merged.title);
        setQuestions(merged.questions);
        return;
      }

      if (event.type === "peers") setPeers(event.peers);
      if (event.type === "ops") applyRemote(event.ops);
      if (event.type === "saved") onRemoteSavedRef.current(event.state, event.name);
    };

    source.onerror = () => {
      // Stop advancing the shadow: edits made from now on are replayed when
      // the stream reconnects and the server sends a fresh "init".
      clientIdRef.current = null;
      setStatus("offline");
    };
    source.onopen = () => setStatus((s) => (s === "offline" ? "connecting" : s));

    return () => {
      source.close();
      if (flushTimer.current) clearTimeout(flushTimer.current);
      flushTimer.current = null;
      outbox.current = [];
      clientIdRef.current = null;
    };
  }, [formId, post, applyRemote, setQuestions, setTitle]);

  // Broadcast local edits.
  useEffect(() => {
    if (!shadow.current || !clientIdRef.current) return;
    const ops = diffState(shadow.current, { title, questions });
    if (ops.length === 0) return;
    shadow.current = { title, questions };
    send(ops);
  }, [title, questions, send]);

  /**
   * After a save the database replaces temporary question ids with real ones.
   * Rename them everywhere instead of replacing content, so edits others made
   * while the save was in flight are kept.
   */
  const renameIds = useCallback(
    (map: Record<string, string>) => {
      if (Object.keys(map).length === 0) return;
      const op: CollabOp = { t: "rename", map };
      if (shadow.current) shadow.current = applyOps(shadow.current, [op]);
      local.current = applyOps(local.current, [op]);
      send([op]);
    },
    [send],
  );

  const announceSaved = useCallback(
    (state: CollabState) => {
      flush();
      post({ kind: "saved", state });
    },
    [flush, post],
  );

  const lastFocus = useRef<string | null>(null);
  const setFocus = useCallback(
    (focus: string | null) => {
      if (lastFocus.current === focus) return;
      lastFocus.current = focus;
      post({ kind: "focus", focus });
    },
    [post],
  );

  const sendLook = useCallback(
    (look: { cover: string | null; icon: string | null }) =>
      send([{ t: "look", ...look }]),
    [send],
  );

  const others = peers.filter((p) => p.clientId !== clientId);

  return {
    peers: others,
    status,
    setFocus,
    renameIds,
    announceSaved,
    sendLook,
  };
}

export type Collab = ReturnType<typeof useCollab>;
