import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

/**
 * Serves a form image. Public, like the forms that show them; ids are
 * unguessable and a replaced image gets a new id, so it can be cached forever.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const asset = await prisma.formAsset.findUnique({
    where: { id },
    select: { mime: true, data: true },
  });
  if (!asset) return new Response("Not found", { status: 404 });

  return new Response(asset.data, {
    headers: {
      "Content-Type": asset.mime,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
