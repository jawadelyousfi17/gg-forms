import "server-only";

import {
  applyOps,
  colorFor,
  type CollabOp,
  type CollabServerEvent,
  type CollabState,
  type Peer,
} from "@/lib/collab";

/**
 * In-memory collaboration rooms, one per form being edited.
 *
 * Like the submission events, this lives in the Node process, so it supports
 * a single app instance (the current Docker setup). Running several instances
 * would need a shared broker such as Redis pub/sub or Postgres LISTEN/NOTIFY.
 */

type Client = Peer & { send: (event: CollabServerEvent) => void };

type Room = {
  /** Latest shared editor state, including unsaved edits. */
  state: CollabState | null;
  clients: Map<string, Client>;
  /** Pending cleanup once the last editor has left. */
  disposeTimer?: ReturnType<typeof setTimeout>;
};

/** Keep unsaved edits briefly after everyone leaves, so a reload keeps them. */
const ROOM_GRACE_MS = 60_000;

type Store = typeof globalThis & { collabRooms?: Map<string, Room> };
const store = globalThis as Store;
const rooms = store.collabRooms ?? (store.collabRooms = new Map());

const peersOf = (room: Room): Peer[] =>
  [...room.clients.values()].map(({ clientId, userId, name, color, focus }) => ({
    clientId,
    userId,
    name,
    color,
    focus,
  }));

function broadcast(room: Room, event: CollabServerEvent, except?: string) {
  for (const client of room.clients.values()) {
    if (client.clientId === except) continue;
    try {
      client.send(event);
    } catch {
      // A closed stream is removed by its own abort handler.
    }
  }
}

export function joinRoom(
  formId: string,
  user: { userId: string; name: string },
  clientId: string,
  send: Client["send"],
) {
  let room = rooms.get(formId);
  if (!room) {
    room = { state: null, clients: new Map() };
    rooms.set(formId, room);
  }
  if (room.disposeTimer) {
    clearTimeout(room.disposeTimer);
    room.disposeTimer = undefined;
  }

  room.clients.set(clientId, {
    clientId,
    userId: user.userId,
    name: user.name,
    color: colorFor(user.userId),
    focus: null,
    send,
  });

  send({ type: "init", clientId, state: room.state, peers: peersOf(room) });
  broadcast(room, { type: "peers", peers: peersOf(room) }, clientId);

  return () => {
    const current = rooms.get(formId);
    if (!current) return;
    current.clients.delete(clientId);
    broadcast(current, { type: "peers", peers: peersOf(current) });
    if (current.clients.size === 0) {
      current.disposeTimer = setTimeout(() => {
        if (current.clients.size === 0) rooms.delete(formId);
      }, ROOM_GRACE_MS);
    }
  };
}

/** The room member behind clientId, if it belongs to this user. */
export function getClient(formId: string, clientId: string, userId: string) {
  const client = rooms.get(formId)?.clients.get(clientId);
  return client && client.userId === userId ? client : null;
}

export function seedRoom(formId: string, state: CollabState) {
  const room = rooms.get(formId);
  if (room && !room.state) room.state = state;
}

export function publishOps(formId: string, from: string, ops: CollabOp[]) {
  const room = rooms.get(formId);
  if (!room) return;
  if (room.state) room.state = applyOps(room.state, ops);
  broadcast(room, { type: "ops", from, ops }, from);
}

export function publishFocus(
  formId: string,
  clientId: string,
  focus: string | null,
) {
  const room = rooms.get(formId);
  const client = room?.clients.get(clientId);
  if (!room || !client || client.focus === focus) return;
  client.focus = focus;
  broadcast(room, { type: "peers", peers: peersOf(room) }, clientId);
}

export function publishSaved(
  formId: string,
  from: string,
  state: CollabState,
) {
  const room = rooms.get(formId);
  const client = room?.clients.get(from);
  if (!room || !client) return;
  broadcast(room, { type: "saved", from, name: client.name, state }, from);
}
