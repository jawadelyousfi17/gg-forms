"use client";

import { useRef, useState } from "react";
import { toast } from "react-hot-toast";
import { cn } from "cn";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Spinner } from "@/components/ui/spinner";
import { ImageIcon, SmileIcon, Trash, Upload } from "@/components/icons";
import {
  COVER_GRADIENTS,
  coverStyle,
  gradientCover,
  ICON_EMOJIS,
  isAssetUrl,
  type CoverGradient,
} from "../form-look";
import { uploadFormImage } from "@/lib/uploadImage";

export type Look = { cover: string | null; icon: string | null };

/** The icon itself: an emoji, or an uploaded image. */
export const FormIcon = ({
  icon,
  className,
}: {
  icon: string;
  className?: string;
}) =>
  isAssetUrl(icon) ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={icon} alt="" className={cn("size-full object-cover", className)} />
  ) : (
    <span className={cn("leading-none", className)}>{icon}</span>
  );

/** Cover + icon as respondents see them. */
export const FormLookDisplay = ({ cover, icon }: Look) => {
  const style = coverStyle(cover);
  return (
    <>
      {style ? (
        <div className="h-40 w-full md:h-52" style={style} />
      ) : (
        <div className="h-16" />
      )}
      {icon && (
        <div className="mx-auto max-w-2xl px-4">
          <div
            className={cn(
              "relative flex size-20 items-center justify-center overflow-hidden rounded-2xl text-5xl",
              style && "-mt-10 border-4 border-background bg-background shadow-sm",
            )}
          >
            <FormIcon icon={icon} />
          </div>
        </div>
      )}
    </>
  );
};

const Segmented = <T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) => (
  <div className="flex gap-1 rounded-lg bg-foreground/[0.05] p-0.5">
    {options.map((o) => (
      <button
        key={o.value}
        type="button"
        onClick={() => onChange(o.value)}
        className={cn(
          "flex-1 rounded-md px-2 py-1 text-xs font-medium transition-colors",
          value === o.value
            ? "bg-background text-foreground shadow-sm"
            : "text-muted-foreground hover:text-foreground",
        )}
      >
        {o.label}
      </button>
    ))}
  </div>
);

const UploadArea = ({
  label,
  busy,
  onFile,
}: {
  label: string;
  busy: boolean;
  onFile: (f: File) => void;
}) => {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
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
        if (file) onFile(file);
      }}
      className={cn(
        "flex h-32 w-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed text-muted-foreground transition-colors hover:border-foreground/30 hover:bg-muted/40 hover:text-foreground",
        over && "border-primary bg-primary/5 text-foreground",
      )}
    >
      {busy ? <Spinner /> : <Upload className="size-5" />}
      <span className="text-sm font-medium">{busy ? "Uploading..." : label}</span>
      <span className="text-xs">PNG, JPEG, WebP or GIF</span>
      <input
        ref={input}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) onFile(file);
        }}
      />
    </button>
  );
};

export const FormLookEditor = ({
  formId,
  look,
  onChange,
}: {
  formId: string;
  look: Look;
  onChange: (look: Look) => void;
}) => {
  const [coverOpen, setCoverOpen] = useState(false);
  const [iconOpen, setIconOpen] = useState(false);
  const [coverTab, setCoverTab] = useState<"gallery" | "upload">("gallery");
  const [iconTab, setIconTab] = useState<"emoji" | "upload">("emoji");
  const [uploading, setUploading] = useState(false);
  const style = coverStyle(look.cover);

  const upload = async (
    file: File,
    kind: "cover" | "icon",
  ) => {
    setUploading(true);
    try {
      const url = await uploadFormImage(
        formId,
        file,
        kind === "cover"
          ? { kind: "width", max: 1600 }
          : { kind: "square", size: 256 },
      );
      onChange({ ...look, [kind]: url });
      if (kind === "cover") setCoverOpen(false);
      else setIconOpen(false);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed");
    }
    setUploading(false);
  };

  const coverPicker = (
    <PopoverContent align="end" className="w-80">
      <Segmented
        value={coverTab}
        onChange={setCoverTab}
        options={[
          { value: "gallery", label: "Gallery" },
          { value: "upload", label: "Upload" },
        ]}
      />
      {coverTab === "gallery" ? (
        <div className="grid grid-cols-4 gap-1.5">
          {(Object.keys(COVER_GRADIENTS) as CoverGradient[]).map((key) => {
            const value = gradientCover(key);
            return (
              <button
                key={key}
                type="button"
                title={key}
                aria-label={`${key} cover`}
                onClick={() => {
                  onChange({ ...look, cover: value });
                  setCoverOpen(false);
                }}
                style={{ background: COVER_GRADIENTS[key] }}
                className={cn(
                  "h-12 rounded-lg ring-offset-2 ring-offset-popover transition hover:scale-[1.04]",
                  look.cover === value && "ring-2 ring-primary",
                )}
              />
            );
          })}
        </div>
      ) : (
        <UploadArea
          label="Upload a cover image"
          busy={uploading}
          onFile={(f) => upload(f, "cover")}
        />
      )}
    </PopoverContent>
  );

  const iconPicker = (
    <PopoverContent align="start" className="w-80">
      <div className="flex items-center gap-2">
        <div className="flex-1">
          <Segmented
            value={iconTab}
            onChange={setIconTab}
            options={[
              { value: "emoji", label: "Emoji" },
              { value: "upload", label: "Upload" },
            ]}
          />
        </div>
        {look.icon && (
          <button
            type="button"
            onClick={() => {
              onChange({ ...look, icon: null });
              setIconOpen(false);
            }}
            className="rounded-md px-2 py-1 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            Remove
          </button>
        )}
      </div>
      {iconTab === "emoji" ? (
        <div className="grid grid-cols-8 gap-0.5">
          {ICON_EMOJIS.map((emoji) => (
            <button
              key={emoji}
              type="button"
              onClick={() => {
                onChange({ ...look, icon: emoji });
                setIconOpen(false);
              }}
              className={cn(
                "flex size-8 items-center justify-center rounded-md text-xl transition hover:bg-muted",
                look.icon === emoji && "bg-muted ring-1 ring-primary",
              )}
            >
              {emoji}
            </button>
          ))}
        </div>
      ) : (
        <UploadArea
          label="Upload an icon"
          busy={uploading}
          onFile={(f) => upload(f, "icon")}
        />
      )}
    </PopoverContent>
  );

  // Always visible, built like the top bar buttons.
  const ghost =
    "flex h-9 items-center gap-2 rounded-lg border border-border/70 bg-background px-3.5 text-sm font-medium text-foreground/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-colors hover:bg-slate-50 hover:text-foreground data-[state=open]:border-blue-300 data-[state=open]:text-blue-600 dark:hover:bg-white/[0.04] [&_svg]:text-muted-foreground";

  return (
    <div className="group/look">
      <Popover open={coverOpen} onOpenChange={setCoverOpen}>
        {style ? (
          // Full page width like the public form: the cover spans the
          // scroll area (positioned to <main>) and sits where its wrapper is.
          <>
          <div className="-mt-21 h-40 md:h-52">
          <div
            className="group/cover absolute inset-x-0 h-40 overflow-hidden md:h-52"
            style={style}
          >
            <div className="absolute right-3 bottom-3 flex gap-1.5 opacity-0 transition-opacity group-hover/cover:opacity-100 focus-within:opacity-100">
              <PopoverTrigger asChild>
                <button
                  type="button"
                  className="rounded-lg bg-background/90 px-2.5 py-1.5 text-xs font-medium shadow-sm backdrop-blur hover:bg-background"
                >
                  Change cover
                </button>
              </PopoverTrigger>
              <button
                type="button"
                aria-label="Remove cover"
                onClick={() => onChange({ ...look, cover: null })}
                className="rounded-lg bg-background/90 px-2 py-1.5 shadow-sm backdrop-blur hover:bg-background"
              >
                <Trash className="size-3.5" />
              </button>
            </div>
          </div>
          </div>
          </>
        ) : null}
        {coverPicker}

        <Popover open={iconOpen} onOpenChange={setIconOpen}>
          {look.icon && (
            <PopoverTrigger asChild>
              <button
                type="button"
                aria-label="Change icon"
                className={cn(
                  // Left edge lines up with the title and questions below.
                  "relative flex h-16 items-center justify-start overflow-hidden rounded-xl text-[56px] transition-opacity hover:opacity-80",
                  isAssetUrl(look.icon) && "w-16",
                  style &&
                    "-mt-10 -ml-1 h-20 border-4 border-background bg-background shadow-sm",
                  style && isAssetUrl(look.icon) && "w-20",
                  style && !isAssetUrl(look.icon) && "px-2",
                )}
              >
                <FormIcon icon={look.icon} />
              </button>
            </PopoverTrigger>
          )}
          {iconPicker}

          <div className="mt-3 flex items-center gap-2">
            {!look.icon && (
              <PopoverTrigger asChild>
                <button type="button" className={ghost}>
                  <SmileIcon className="size-4" /> Add icon
                </button>
              </PopoverTrigger>
            )}
            {!style && (
              <button
                type="button"
                className={ghost}
                onClick={() => onChange({ ...look, cover: gradientCover("aurora") })}
              >
                <ImageIcon className="size-4" /> Add cover
              </button>
            )}
          </div>
        </Popover>
      </Popover>
    </div>
  );
};
