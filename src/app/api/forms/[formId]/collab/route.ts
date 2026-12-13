import { z } from "zod";
import { getCurrentUserId } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { QuestionSchema } from "@/schemas/form.schema";
import { MAX_QUESTIONS } from "@/types/forms.types";
import type { CollabServerEvent } from "@/lib/collab";
import {
  getClient,
  joinRoom,
  publishFocus,
  publishOps,
  publishSaved,
  seedRoom,
} from "@/server/events/collab.events";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Params = { params: Promise<{ formId: string }> };

/** Only organization admins can open the editor, so only they can join. */
async function getEditor(formId: string) {
  const userId = await getCurrentUserId();
  if (!userId) return null;
  const form = await prisma.form.findUnique({
    where: { id: formId },
    select: { organizationId: true },
  });
  if (!form) return null;
  const member = await prisma.orgMember.findUnique({
    where: {
      userId_organizationId: { userId, organizationId: form.organizationId },
    },
    select: { role: true, user: { select: { name: true } } },
  });
  if (member?.role !== "ADMIN") return null;
  return { userId, name: member.user.name };
}

// Same limits as saving a form, but tolerant of half-typed content: a question
// can be momentarily empty while someone is typing it.
const LiveQuestion = QuestionSchema.extend({
  id: z.string().min(1).max(100),
  label: z.string().max(200),
});
const LiveFields = LiveQuestion.omit({ id: true }).partial();
const LiveState = z.object({
  title: z.string().max(100),
  questions: z.array(LiveQuestion).max(MAX_QUESTIONS),
});
const Id = z.string().min(1).max(100);

const OpSchema = z.discriminatedUnion("t", [
  z.object({ t: z.literal("title"), v: z.string().max(100) }),
  z.object({ t: z.literal("upsert"), q: LiveQuestion, after: Id.nullable() }),
  z.object({ t: z.literal("patch"), id: Id, f: LiveFields }),
  z.object({ t: z.literal("delete"), id: Id }),
  z.object({ t: z.literal("order"), ids: z.array(Id).max(MAX_QUESTIONS * 2) }),
  z.object({ t: z.literal("rename"), map: z.record(Id, Id) }),
  z.object({
    t: z.literal("look"),
    cover: z.string().max(200).nullable(),
    icon: z.string().max(200).nullable(),
  }),
]);

const MessageSchema = z.discriminatedUnion("kind", [
  z.object({
    clientId: Id,
    kind: z.literal("ops"),
    ops: z.array(OpSchema).min(1).max(500),
  }),
  z.object({ clientId: Id, kind: z.literal("seed"), state: LiveState }),
  z.object({ clientId: Id, kind: z.literal("saved"), state: LiveState }),
  z.object({ clientId: Id, kind: z.literal("focus"), focus: Id.nullable() }),
]);

export async function GET(request: Request, { params }: Params) {
  const { formId } = await params;
  const editor = await getEditor(formId);
  if (!editor) return Response.json({ error: "Forbidden" }, { status: 403 });

  const clientId = crypto.randomUUID();
  const encoder = new TextEncoder();
  let keepAlive: ReturnType<typeof setInterval> | undefined;
  let leave = () => {};
  let closeStream = () => {};

  const stream = new ReadableStream({
    start(controller) {
      let closed = false;
      const send = (event: CollabServerEvent) => {
        if (closed) return;
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
      };

      closeStream = () => {
        if (closed) return;
        closed = true;
        leave();
        if (keepAlive) clearInterval(keepAlive);
        try {
          controller.close();
        } catch {}
      };

      leave = joinRoom(formId, editor, clientId, send);
      keepAlive = setInterval(() => {
        if (!closed) controller.enqueue(encoder.encode(": keep-alive\n\n"));
      }, 25_000);
      request.signal.addEventListener("abort", closeStream, { once: true });
    },
    cancel() {
      closeStream();
    },
  });

  return new Response(stream, {
    headers: {
      "Cache-Control": "no-cache, no-transform",
      "Content-Type": "text/event-stream; charset=utf-8",
      "X-Accel-Buffering": "no",
    },
  });
}

export async function POST(request: Request, { params }: Params) {
  const { formId } = await params;
  const userId = await getCurrentUserId();
  if (!userId) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = MessageSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return Response.json({ error: "Invalid message" }, { status: 400 });

  const message = parsed.data;
  // Being in the room proves the admin check already passed on connect.
  if (!getClient(formId, message.clientId, userId))
    return Response.json({ error: "Not in this room" }, { status: 409 });

  switch (message.kind) {
    case "ops":
      publishOps(formId, message.clientId, message.ops);
      break;
    case "seed":
      seedRoom(formId, message.state);
      break;
    case "focus":
      publishFocus(formId, message.clientId, message.focus);
      break;
    case "saved":
      publishSaved(formId, message.clientId, message.state);
      break;
  }
  return new Response(null, { status: 204 });
}
