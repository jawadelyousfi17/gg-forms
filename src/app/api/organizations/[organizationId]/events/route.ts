import { getCurrentUserId, isOrganizationMember } from "@/lib/auth";
import { subscribeToSubmissionCreated } from "@/server/events/submission.events";

export const runtime = "nodejs";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ organizationId: string }> },
) {
  const { organizationId } = await params;

  const userId = await getCurrentUserId();

  if (!userId)
    return Response.json({ error: "Unauthorized" }, { status: 401 });

  const isMember = await isOrganizationMember(userId, organizationId);

  if (!isMember)
    return Response.json({ error: "Forbidden" }, { status: 403 });

  const encoder = new TextEncoder();
  let keepAlive: ReturnType<typeof setInterval> | undefined;
  let closeStream = () => {};
  let unsubscribe = () => {};

  const stream = new ReadableStream({
    start(controller) {
      let closed = false;

      closeStream = () => {
        if (closed) return;
        closed = true;

        unsubscribe();
        
        if (keepAlive) clearInterval(keepAlive);
        controller.close();
      };

      unsubscribe = subscribeToSubmissionCreated(organizationId, () => {
        controller.enqueue(
          encoder.encode("event: submission.created\ndata: {}\n\n"),
        );
      });

      controller.enqueue(encoder.encode(`: connected to ${organizationId}\n\n`));

      keepAlive = setInterval(() => {
        controller.enqueue(encoder.encode(": keep-alive\n\n"));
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
