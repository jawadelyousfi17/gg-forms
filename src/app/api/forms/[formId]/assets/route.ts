import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/permissions";
import {
  ASSET_MIME,
  ASSET_PATH,
  MAX_ASSET_BYTES,
} from "@/components/forms/form-look";

export const runtime = "nodejs";

/** Upload an image for a form's cover or icon. Admins of the form only. */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ formId: string }> },
) {
  const { formId } = await params;
  const form = await prisma.form.findUnique({
    where: { id: formId },
    select: { organizationId: true },
  });
  if (!form || !(await requireAdmin(form.organizationId)).success)
    return Response.json({ error: "Forbidden" }, { status: 403 });

  const file = (await request.formData().catch(() => null))?.get("file");
  if (!(file instanceof File))
    return Response.json({ error: "No file" }, { status: 400 });
  if (!ASSET_MIME.includes(file.type))
    return Response.json(
      { error: "Use a PNG, JPEG, WebP or GIF image" },
      { status: 415 },
    );
  if (file.size > MAX_ASSET_BYTES)
    return Response.json({ error: "Image is too large (max 2 MB)" }, { status: 413 });

  const asset = await prisma.formAsset.create({
    data: {
      formId,
      mime: file.type,
      size: file.size,
      data: new Uint8Array(await file.arrayBuffer()),
    },
    select: { id: true },
  });

  return Response.json({ url: `${ASSET_PATH}${asset.id}` });
}
