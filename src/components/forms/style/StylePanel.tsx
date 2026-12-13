"use client";

import {
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";
import { cn } from "cn";
import { NAV_SIDEBAR } from "@/components/layout/AppTopbar";
import { Check, Plus, X } from "@/components/icons";
import { Spinner } from "@/components/ui/spinner";
import { fontClass } from "@/lib/formFonts";
import {
  ACCENTS,
  BACKGROUNDS,
  CORNERS,
  DEFAULT_STYLE,
  FONTS,
  type FormStyle,
  LAYOUTS,
  SIZES,
  WIDTHS,
  ALIGNS,
} from "@/lib/formStyle";
import { getFormStyle, updateFormStyle } from "@/server/actions/form.actions";

/** Event the editor listens to, to show a style before it is saved. */
export const STYLE_EVENT = "form-style-preview";
export type StyleEventDetail = { formId: string; style: FormStyle };

const announce = (formId: string, style: FormStyle) =>
  window.dispatchEvent(
    new CustomEvent<StyleEventDetail>(STYLE_EVENT, {
      detail: { formId, style },
    }),
  );

const same = (a: FormStyle, b: FormStyle) =>
  (Object.keys(a) as (keyof FormStyle)[]).every((k) => a[k] === b[k]);

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <div className="flex flex-col gap-2">
    <span className="text-xs font-medium text-muted-foreground">{title}</span>
    {children}
  </div>
);

/**
 * Preset colours plus a last swatch that opens the colour picker; a custom
 * colour is stored as "#rrggbb".
 */
const Swatches = ({
  presets,
  value,
  disabled,
  onChange,
}: {
  presets: Record<string, string>;
  value: string;
  disabled: boolean;
  onChange: (value: string) => void;
}) => {
  const custom = value.startsWith("#");
  const ring = "ring-2 ring-slate-400";
  const light = (hex: string) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b > 160;
  };
  return (
    <div className="flex flex-wrap gap-2">
      {Object.entries(presets).map(([name, hex]) => (
        <button
          key={name}
          type="button"
          disabled={disabled}
          aria-label={name}
          title={name[0].toUpperCase() + name.slice(1)}
          onClick={() => onChange(name)}
          className={cn(
            "flex size-8 items-center justify-center rounded-full ring-offset-2 transition-shadow",
            light(hex) ? "border border-border/70 text-slate-700" : "text-white",
            value === name && ring,
          )}
          style={{ backgroundColor: hex }}
        >
          {value === name && <Check className="size-4" />}
        </button>
      ))}
      <label
        title="Custom colour"
        className={cn(
          "relative flex size-8 cursor-pointer items-center justify-center overflow-hidden rounded-full ring-offset-2 transition-shadow has-disabled:cursor-not-allowed",
          custom && ring,
          custom && light(value) ? "text-slate-700" : "text-white",
        )}
        style={{
          background: custom
            ? value
            : "conic-gradient(#ef4444, #f59e0b, #22c55e, #06b6d4, #6366f1, #d946ef, #ef4444)",
        }}
      >
        {custom ? <Check className="size-4" /> : <Plus className="size-4 drop-shadow" />}
        <input
          type="color"
          aria-label="Custom colour"
          disabled={disabled}
          value={custom ? value : "#888888"}
          onChange={(e) => onChange(e.target.value)}
          className="absolute inset-0 cursor-pointer opacity-0"
        />
      </label>
    </div>
  );
};

/**
 * Style: a panel that slides in over the right side of the page. Changes
 * show on the editor right away; Save keeps them for the public form,
 * closing without saving puts the saved look back.
 */
export const StylePanel = ({
  formId,
  open,
  onClose,
}: {
  formId: string;
  open: boolean;
  onClose: () => void;
}) => {
  const router = useRouter();
  // Rendered on <body>, outside the dark top bar that opens it.
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const [saved, setSaved] = useState<FormStyle | null>(null);
  const [style, setStyle] = useState<FormStyle>(DEFAULT_STYLE);
  const [canEdit, setCanEdit] = useState(false);
  const [saving, setSaving] = useState(false);
  const dirty = saved !== null && !same(style, saved);

  // Load the saved style each time the panel opens.
  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    getFormStyle(formId).then((res) => {
      if (cancelled || !res) return;
      setSaved(res.style);
      setStyle(res.style);
      setCanEdit(res.canEdit);
    });
    return () => {
      cancelled = true;
    };
  }, [open, formId]);

  // The editor shows whatever is picked here, saved or not.
  useEffect(() => {
    if (saved !== null) announce(formId, style);
  }, [formId, style, saved]);

  const close = () => {
    if (saved) setStyle(saved);
    onClose();
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !document.querySelector("[role=dialog]")) close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, saved]);

  const set = <K extends keyof FormStyle>(key: K, value: FormStyle[K]) =>
    setStyle((prev) => ({ ...prev, [key]: value }));

  const save = async () => {
    setSaving(true);
    const res = await updateFormStyle(formId, style);
    setSaving(false);
    if (!res.ok) {
      toast.error(res.error ?? "Could not save the style");
      return;
    }
    setSaved(style);
    toast.success("Style saved");
    router.refresh();
  };

  const choice = (active: boolean) =>
    cn(
      "flex items-center justify-center rounded-lg border text-sm transition-colors disabled:cursor-not-allowed",
      active
        ? "border-blue-600 bg-blue-50 text-blue-700"
        : "border-border/70 bg-background text-foreground/80 hover:border-slate-300",
    );

  if (!mounted) return null;
  return createPortal(
    <aside
      aria-label="Form style"
      aria-hidden={!open}
      inert={!open}
      className={cn(
        "fixed right-0 bottom-0 z-40 flex w-[19rem] flex-col border-l border-border/70 bg-background shadow-[-12px_0_32px_rgba(15,23,42,0.06)] transition-transform duration-200 ease-out",
        // Under the top bar, or full height with the sidebar layout.
        NAV_SIDEBAR ? "top-0" : "top-13",
        open ? "translate-x-0" : "translate-x-full",
      )}
    >
      <div className="flex items-center justify-between px-5 pt-4 pb-2">
        <div className="flex flex-col">
          <h2 className="text-base font-semibold">Style</h2>
          <span className="text-xs text-muted-foreground">
            How the public form looks.
          </span>
        </div>
        <button
          type="button"
          onClick={close}
          aria-label="Close style"
          className="flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-slate-100 hover:text-foreground"
        >
          <X className="size-4" />
        </button>
      </div>

      {saved === null ? (
        <div className="flex flex-1 items-center justify-center">
          <Spinner className="size-5 text-muted-foreground" />
        </div>
      ) : (
        <div className="no-scrollbar flex flex-1 flex-col gap-6 overflow-y-auto px-5 py-3">
          <Section title="Layout">
            <div className="grid grid-cols-2 gap-2">
              {(Object.keys(LAYOUTS) as FormStyle["layout"][]).map((l) => (
                <button
                  key={l}
                  type="button"
                  disabled={!canEdit}
                  onClick={() => set("layout", l)}
                  className={cn(choice(style.layout === l), "h-16 flex-col gap-1.5")}
                >
                  <span className="flex h-6 w-10 flex-col justify-center gap-1">
                    {l === "classic" ? (
                      <>
                        <span className="h-1 w-full rounded-full bg-current opacity-60" />
                        <span className="h-1 w-full rounded-full bg-current opacity-60" />
                        <span className="h-1 w-3/4 rounded-full bg-current opacity-60" />
                      </>
                    ) : (
                      <span className="mx-auto h-1.5 w-7 rounded-full bg-current opacity-80" />
                    )}
                  </span>
                  <span className="text-xs">{LAYOUTS[l]}</span>
                </button>
              ))}
            </div>
          </Section>

          <Section title="Font">
            <div className="grid grid-cols-2 gap-2">
              {(Object.keys(FONTS) as FormStyle["font"][]).map((f) => (
                <button
                  key={f}
                  type="button"
                  disabled={!canEdit}
                  onClick={() => set("font", f)}
                  className={cn(choice(style.font === f), "h-14 flex-col gap-0.5")}
                >
                  <span className={cn("text-lg leading-none", fontClass(f))}>Aa</span>
                  <span className="text-xs">{FONTS[f]}</span>
                </button>
              ))}
            </div>
          </Section>

          <Section title="Accent">
            <Swatches
              presets={ACCENTS}
              value={style.accent}
              disabled={!canEdit}
              onChange={(v) => set("accent", v)}
            />
          </Section>

          <Section title="Background">
            <Swatches
              presets={BACKGROUNDS}
              value={style.background}
              disabled={!canEdit}
              onChange={(v) => set("background", v)}
            />
          </Section>

          <Section title="Corners">
            <div className="grid grid-cols-3 gap-2">
              {(Object.keys(CORNERS) as FormStyle["corners"][]).map((c) => (
                <button
                  key={c}
                  type="button"
                  disabled={!canEdit}
                  onClick={() => set("corners", c)}
                  className={cn(choice(style.corners === c), "h-14 flex-col gap-1")}
                >
                  <span
                    className="size-5 border-2 border-r-0 border-b-0 border-current"
                    style={{ borderTopLeftRadius: `calc(${CORNERS[c]} * 1.6)` }}
                  />
                  <span className="text-xs capitalize">{c}</span>
                </button>
              ))}
            </div>
          </Section>

          <Section title="Width">
            <div className="grid grid-cols-3 gap-2">
              {(Object.keys(WIDTHS) as FormStyle["width"][]).map((w, i) => (
                <button
                  key={w}
                  type="button"
                  disabled={!canEdit}
                  onClick={() => set("width", w)}
                  className={cn(choice(style.width === w), "h-14 flex-col gap-1.5")}
                >
                  <span
                    className="h-3 rounded-sm border-2 border-current opacity-70"
                    style={{ width: 14 + i * 7 }}
                  />
                  <span className="text-xs capitalize">{w}</span>
                </button>
              ))}
            </div>
          </Section>

          <Section title="Text size">
            <div className="grid grid-cols-3 gap-2">
              {(Object.keys(SIZES) as FormStyle["size"][]).map((z, i) => (
                <button
                  key={z}
                  type="button"
                  disabled={!canEdit}
                  onClick={() => set("size", z)}
                  className={cn(choice(style.size === z), "h-14 flex-col gap-0.5")}
                >
                  <span className="leading-none" style={{ fontSize: 13 + i * 3 }}>
                    Aa
                  </span>
                  <span className="text-xs capitalize">{z}</span>
                </button>
              ))}
            </div>
          </Section>

          <Section title="Alignment">
            <div className="grid grid-cols-2 gap-2">
              {(Object.keys(ALIGNS) as FormStyle["align"][]).map((al) => (
                <button
                  key={al}
                  type="button"
                  disabled={!canEdit}
                  onClick={() => set("align", al)}
                  className={cn(choice(style.align === al), "h-14 flex-col gap-1.5")}
                >
                  <span
                    className={cn(
                      "flex w-8 flex-col gap-1",
                      al === "center" ? "items-center" : "items-start",
                    )}
                  >
                    <span className="h-1 w-full rounded-full bg-current opacity-70" />
                    <span className="h-1 w-5 rounded-full bg-current opacity-70" />
                  </span>
                  <span className="text-xs">{ALIGNS[al]}</span>
                </button>
              ))}
            </div>
          </Section>

          <Section title="Submit button">
            <input
              value={style.submitText}
              disabled={!canEdit}
              maxLength={40}
              placeholder="Submit"
              onChange={(e) => set("submitText", e.target.value)}
              className="h-9 rounded-lg border border-border/70 bg-background px-3 text-sm outline-none placeholder:text-muted-foreground/70 focus:border-blue-600 focus:ring-3 focus:ring-blue-600/15 disabled:cursor-not-allowed"
            />
          </Section>
        </div>
      )}

      <div className="px-5 py-4">
        {canEdit ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={save}
              disabled={!dirty || saving}
              className="flex h-9 flex-1 items-center justify-center gap-1.5 rounded-[3px] bg-blue-600 px-3.5 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
            >
              {saving && <Spinner className="size-4" />}
              {dirty ? "Save style" : "Saved"}
            </button>
            <button
              type="button"
              onClick={() => setStyle(dirty && saved ? saved : DEFAULT_STYLE)}
              disabled={!dirty && same(style, DEFAULT_STYLE)}
              className="h-9 rounded-lg px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-slate-100 hover:text-foreground disabled:opacity-40"
            >
              {dirty ? "Discard" : "Reset"}
            </button>
          </div>
        ) : (
          saved !== null && (
            <p className="text-sm text-muted-foreground">
              Only admins can change the style.
            </p>
          )
        )}
      </div>
    </aside>,
    document.body,
  );
};
