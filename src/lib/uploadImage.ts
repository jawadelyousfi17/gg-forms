"use client";

import { MAX_ASSET_BYTES } from "@/components/forms/form-look";

type Fit =
  /** Scale down to at most this width, keep proportions. */
  | { kind: "width"; max: number }
  /** Center-crop to a square of this size. */
  | { kind: "square"; size: number };

/**
 * Resize and compress an image in the browser before upload, so stored images
 * stay small and pages load fast. GIFs are uploaded as-is to keep animation.
 */
async function prepare(file: File, fit: Fit): Promise<Blob> {
  if (file.type === "image/gif") return file;
  const bitmap = await createImageBitmap(file);
  let sx = 0,
    sy = 0,
    sw = bitmap.width,
    sh = bitmap.height,
    w: number,
    h: number;

  if (fit.kind === "square") {
    const side = Math.min(sw, sh);
    sx = (sw - side) / 2;
    sy = (sh - side) / 2;
    sw = sh = side;
    w = h = Math.min(fit.size, side);
  } else {
    const scale = Math.min(1, fit.max / sw);
    w = Math.round(sw * scale);
    h = Math.round(sh * scale);
  }

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  canvas.getContext("2d")!.drawImage(bitmap, sx, sy, sw, sh, 0, 0, w, h);
  bitmap.close();

  for (const quality of [0.86, 0.75, 0.6]) {
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/webp", quality),
    );
    if (blob && blob.size <= MAX_ASSET_BYTES) return blob;
  }
  throw new Error("Image is too large");
}

/** Upload an image for a form; resolves to its URL. */
export async function uploadFormImage(
  formId: string,
  file: File,
  fit: Fit,
): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("Pick an image file");
  const blob = await prepare(file, fit);
  const body = new FormData();
  body.append("file", blob, file.name);
  const res = await fetch(`/api/forms/${formId}/assets`, {
    method: "POST",
    body,
  });
  const json = (await res.json().catch(() => ({}))) as {
    url?: string;
    error?: string;
  };
  if (!res.ok || !json.url) throw new Error(json.error ?? "Upload failed");
  return json.url;
}
