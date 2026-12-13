/** Built-in covers and icon choices, shared by the editor and the public form. */

export const COVER_GRADIENTS = {
  aurora: "linear-gradient(135deg, #a78bfa 0%, #60a5fa 50%, #34d399 100%)",
  sunset: "linear-gradient(135deg, #fb7185 0%, #fb923c 55%, #facc15 100%)",
  ocean: "linear-gradient(135deg, #0ea5e9 0%, #6366f1 100%)",
  peach: "linear-gradient(135deg, #fed7aa 0%, #fbcfe8 100%)",
  mint: "linear-gradient(135deg, #bbf7d0 0%, #a5f3fc 100%)",
  lavender: "linear-gradient(135deg, #e9d5ff 0%, #c7d2fe 100%)",
  dusk: "linear-gradient(135deg, #312e81 0%, #7c3aed 60%, #db2777 100%)",
  forest: "linear-gradient(135deg, #064e3b 0%, #059669 100%)",
  graphite: "linear-gradient(135deg, #18181b 0%, #52525b 100%)",
  sand: "linear-gradient(135deg, #f5f5f4 0%, #e7e5e4 50%, #d6d3d1 100%)",
  berry: "linear-gradient(135deg, #be185d 0%, #9333ea 100%)",
  sky: "linear-gradient(180deg, #bae6fd 0%, #e0f2fe 100%)",
} as const;

export type CoverGradient = keyof typeof COVER_GRADIENTS;

const GRADIENT_PREFIX = "gradient:";

export const gradientCover = (key: CoverGradient) => `${GRADIENT_PREFIX}${key}`;

/** CSS background for a stored cover value, or null when there is none. */
export function coverStyle(cover: string | null | undefined) {
  if (!cover) return null;
  if (cover.startsWith(GRADIENT_PREFIX)) {
    const key = cover.slice(GRADIENT_PREFIX.length) as CoverGradient;
    const gradient = COVER_GRADIENTS[key];
    return gradient ? { background: gradient } : null;
  }
  if (isAssetUrl(cover))
    return {
      backgroundImage: `url("${cover}")`,
      backgroundSize: "cover",
      backgroundPosition: "center",
    };
  return null;
}

export const ASSET_PATH = "/api/assets/";
export const isAssetUrl = (value: string | null | undefined) =>
  !!value && value.startsWith(ASSET_PATH);

export const ICON_EMOJIS = [
  "📝", "📋", "🗓️", "📅", "✅", "📣", "💬", "💡",
  "🎉", "🎟️", "🏆", "🚀", "⭐", "❤️", "🔥", "✨",
  "👋", "🙌", "🤝", "👩‍💻", "🧑‍🎓", "💼", "🏢", "🏫",
  "📊", "📈", "🧪", "🛠️", "🎨", "📸", "🎵", "🎮",
  "🍕", "☕", "🌍", "🌱", "🐾", "🏃", "🧘", "🎁",
  "📦", "🛒", "💳", "🔒", "📞", "✉️", "📍", "❓",
];

/** Largest upload accepted, after the browser has resized and compressed it. */
export const MAX_ASSET_BYTES = 2 * 1024 * 1024;
export const ASSET_MIME = ["image/webp", "image/jpeg", "image/png", "image/gif"];
