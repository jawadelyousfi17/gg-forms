"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "cn";
import { toast } from "react-hot-toast";
import { Spinner } from "@/components/ui/spinner";
import { ImageIcon, Upload } from "@/components/icons";
import { EditableQuestion } from "@/schemas/form.schema";
import { uploadFormImage } from "@/lib/uploadImage";

/** Editors for layout blocks: heading, text, image and page break. */
export const BlockEditor = ({
  block,
  formId,
  pageNumber,
  isNew,
  setLabel,
  setContent,
}: {
  block: EditableQuestion;
  formId: string;
  /** For page breaks: the number of the page this break starts. */
  pageNumber: number;
  isNew: boolean;
  setLabel: (value: string) => void;
  /** Paragraph text, or the image URL. */
  setContent: (value: string) => void;
}) => {
  const focusRef = useRef<HTMLInputElement & HTMLTextAreaElement>(null);
  useEffect(() => {
    if (!isNew) return;
    focusRef.current?.focus();
    focusRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [isNew]);

  const field =
    "w-full resize-none bg-transparent outline-none placeholder:text-muted-foreground/40";

  if (block.type === "HEADING")
    return (
      <input
        ref={focusRef}
        value={block.label}
        maxLength={200}
        placeholder="Heading"
        aria-label="Heading"
        onChange={(e) => setLabel(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
        className={cn(field, "h-12 text-2xl font-semibold tracking-tight")}
      />
    );

  if (block.type === "PARAGRAPH")
    return (
      <textarea
        ref={focusRef}
        value={block.placeholder}
        maxLength={2000}
        rows={2}
        placeholder="Write some text for respondents: instructions, context, a welcome note..."
        aria-label="Text"
        onChange={(e) => setContent(e.target.value)}
        className={cn(
          field,
          "field-sizing-content min-h-12 py-2 leading-relaxed text-foreground/80",
        )}
      />
    );

  if (block.type === "IMAGE")
    return (
      <ImageBlock
        block={block}
        formId={formId}
        setLabel={setLabel}
        setContent={setContent}
      />
    );

  // PAGE_BREAK
  return (
    <div className="flex flex-col gap-1 py-2">
      <div className="flex items-center gap-3 text-xs font-medium text-muted-foreground">
        <span className="h-px flex-1 border-t border-dashed border-foreground/20" />
        <span className="rounded-full border border-dashed border-foreground/20 px-2.5 py-0.5">
          Page {pageNumber}
        </span>
        <span className="h-px flex-1 border-t border-dashed border-foreground/20" />
      </div>
      <input
        ref={focusRef}
        value={block.label}
        maxLength={200}
        placeholder={`Page ${pageNumber} title (optional)`}
        aria-label={`Page ${pageNumber} title`}
        onChange={(e) => setLabel(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
        className={cn(field, "h-9 text-center text-sm font-medium")}
      />
    </div>
  );
};

const ImageBlock = ({
  block,
  formId,
  setLabel,
  setContent,
}: {
  block: EditableQuestion;
  formId: string;
  setLabel: (value: string) => void;
  setContent: (value: string) => void;
}) => {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);

  const upload = async (file: File) => {
    setBusy(true);
    try {
      setContent(
        await uploadFormImage(formId, file, { kind: "width", max: 1400 }),
      );
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed");
    }
    setBusy(false);
  };

  const picker = (
    <input
      ref={input}
      type="file"
      accept="image/png,image/jpeg,image/webp,image/gif"
      className="hidden"
      onChange={(e) => {
        const file = e.target.files?.[0];
        e.target.value = "";
        if (file) upload(file);
      }}
    />
  );

  if (!block.placeholder)
    return (
      <button
        type="button"
        disabled={busy}
        onClick={() => input.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          const file = e.dataTransfer.files[0];
          if (file) upload(file);
        }}
        className={cn(
          "flex h-40 w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed text-muted-foreground transition-colors hover:border-foreground/30 hover:bg-muted/40 hover:text-foreground",
          over && "border-primary bg-primary/5 text-foreground",
        )}
      >
        {busy ? <Spinner /> : <ImageIcon className="size-6" />}
        <span className="text-sm font-medium">
          {busy ? "Uploading..." : "Click or drop an image"}
        </span>
        {picker}
      </button>
    );

  return (
    <figure className="group/img flex flex-col gap-2">
      <div className="relative overflow-hidden rounded-xl bg-muted">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={block.placeholder}
          alt={block.label}
          className="max-h-96 w-full object-cover"
        />
        <button
          type="button"
          disabled={busy}
          onClick={() => input.current?.click()}
          className="absolute right-3 bottom-3 flex items-center gap-1.5 rounded-lg bg-background/90 px-2.5 py-1.5 text-xs font-medium opacity-0 shadow-sm backdrop-blur transition-opacity group-hover/img:opacity-100 focus-visible:opacity-100"
        >
          {busy ? <Spinner className="size-3" /> : <Upload className="size-3.5" />}
          Replace
        </button>
        {picker}
      </div>
      <input
        value={block.label}
        maxLength={200}
        placeholder="Add a caption (optional)"
        aria-label="Image caption"
        onChange={(e) => setLabel(e.target.value)}
        className="w-full bg-transparent text-sm text-muted-foreground outline-none placeholder:text-muted-foreground/40"
      />
    </figure>
  );
};
