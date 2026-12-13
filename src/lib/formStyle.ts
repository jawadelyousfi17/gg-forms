import type { CSSProperties } from "react";
import { z } from "zod";

/**
 * A form's look on its public page: layout, font, colours, corners, width,
 * text size, alignment and the submit button's text. Accent and background
 * are a preset name or any "#rrggbb" colour.
 * Stored as JSON on Form.style; anything missing falls back to the default.
 */
export const FONTS = {
  manrope: "Manrope",
  inter: "Inter",
  serif: "Serif",
  mono: "Mono",
} as const;

export const ACCENTS = {
  emerald: "#059669",
  blue: "#2563eb",
  violet: "#7c3aed",
  rose: "#e11d48",
  orange: "#ea580c",
  ink: "#18181b",
} as const;

/** The presets the Style panel shows: three light, three dark. */
export const BACKGROUNDS = {
  white: "#ffffff",
  mist: "#f8fafc",
  sand: "#fbf7f1",
  grey: "#888888",
  graphite: "#2a2a2e",
  night: "#0f1012",
} as const;

/** Earlier presets, no longer offered; forms that use one keep it. */
const OLD_BACKGROUNDS = {
  mint: "#f0fdf6",
  lavender: "#f6f4ff",
  blush: "#fdf4f5",
  midnight: "#0f172a",
} as const;
const ALL_BACKGROUNDS = { ...BACKGROUNDS, ...OLD_BACKGROUNDS };

export const CORNERS = {
  sharp: "0.125rem",
  soft: "0.5rem",
  round: "0.9rem",
} as const;

export const LAYOUTS = {
  classic: "All questions",
  focus: "One at a time",
} as const;

export const WIDTHS = {
  narrow: "max-w-xl",
  regular: "max-w-2xl",
  wide: "max-w-3xl",
} as const;

/** Scale for the whole form (text, fields and spacing together). */
export const SIZES = {
  small: 0.92,
  regular: 1,
  large: 1.1,
} as const;

export const ALIGNS = {
  left: "Left",
  center: "Center",
} as const;

const HEX = /^#[0-9a-f]{6}$/i;
const keys = <T extends object>(o: T) =>
  z.enum(Object.keys(o) as [Extract<keyof T, string>]);

export const FormStyleSchema = z.object({
  /** "focus" shows one question per screen. */
  layout: keys(LAYOUTS),
  font: keys(FONTS),
  accent: z.union([keys(ACCENTS), z.string().regex(HEX)]),
  background: z.union([keys(ALL_BACKGROUNDS), z.string().regex(HEX)]),
  corners: keys(CORNERS),
  width: keys(WIDTHS),
  size: keys(SIZES),
  align: keys(ALIGNS),
  /** Text on the last button; empty means "Submit". */
  submitText: z.string().trim().max(40),
});

export type FormStyle = z.infer<typeof FormStyleSchema>;

export const DEFAULT_STYLE: FormStyle = {
  layout: "classic",
  font: "manrope",
  accent: "emerald",
  background: "white",
  corners: "soft",
  width: "regular",
  size: "regular",
  align: "left",
  submitText: "",
};

/** The colour behind a preset name or custom value. */
export const accentColor = (accent: FormStyle["accent"]) =>
  accent in ACCENTS ? ACCENTS[accent as keyof typeof ACCENTS] : accent;
export const backgroundColor = (bg: FormStyle["background"]) =>
  bg in ALL_BACKGROUNDS
    ? ALL_BACKGROUNDS[bg as keyof typeof ALL_BACKGROUNDS]
    : bg;

/** Dark backgrounds get light text (the app's dark theme). */
export const isDarkBackground = (bg: FormStyle["background"]) => {
  const hex = backgroundColor(bg).slice(1);
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.45;
};

/** Reads a stored style, keeping only valid values. */
export const parseStyle = (raw: unknown): FormStyle => {
  const value = (raw && typeof raw === "object" ? raw : {}) as Record<
    string,
    unknown
  >;
  const pick = <K extends keyof FormStyle>(key: K) => {
    const one = FormStyleSchema.shape[key].safeParse(value[key]);
    return (one.success ? one.data : DEFAULT_STYLE[key]) as FormStyle[K];
  };
  return Object.fromEntries(
    (Object.keys(DEFAULT_STYLE) as (keyof FormStyle)[]).map((k) => [k, pick(k)]),
  ) as FormStyle;
};

/**
 * CSS variables for a wrapper around the form. The app's accent utilities
 * (blue-*) read --color-blue-*, so re-pointing them here re-colours every
 * button, ring and highlight inside; --radius sets the corners.
 */
export const styleVars = (style: FormStyle): CSSProperties => {
  const a = accentColor(style.accent);
  const bg = backgroundColor(style.background);
  // On a dark background the light tints (chips, selected options) blend
  // into the background, and the dark shades (text on those tints) turn
  // light, so both stay readable.
  const dark = isDarkBackground(style.background);
  const mix = (pct: number, other: "white" | "black") =>
    `color-mix(in oklab, ${a} ${pct}%, ${
      dark ? (other === "white" ? bg : "white") : other
    })`;
  return {
    ["--color-blue-50" as string]: mix(7, "white"),
    ["--color-blue-100" as string]: mix(14, "white"),
    ["--color-blue-200" as string]: mix(28, "white"),
    ["--color-blue-300" as string]: mix(48, "white"),
    ["--color-blue-400" as string]: mix(72, "white"),
    ["--color-blue-500" as string]: mix(88, "white"),
    ["--color-blue-600" as string]: a,
    // Checkboxes, radios and the 0–10 scale use "primary": the accent too.
    ["--primary" as string]: a,
    ["--primary-foreground" as string]: "#ffffff",
    // Focus rings and outlines follow the accent too.
    ["--ring" as string]: a,
    ["--color-blue-700" as string]: mix(85, "black"),
    ["--color-blue-800" as string]: mix(70, "black"),
    ["--color-blue-900" as string]: mix(55, "black"),
    ["--color-blue-950" as string]: mix(40, "black"),
    ["--radius" as string]: CORNERS[style.corners],
    ["--background" as string]: bg,
    // Borders and field outlines: a light line on dark backgrounds (the
    // dark theme's own grey barely shows on near-black).
    ...(dark && {
      ["--border" as string]: `color-mix(in oklab, white 22%, ${bg})`,
      ["--input" as string]: `color-mix(in oklab, white 26%, ${bg})`,
    }),
    backgroundColor: bg,
  };
};
