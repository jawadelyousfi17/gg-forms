import "server-only";
import { headers } from "next/headers";

export type VisitorInfo = {
  country: string | null;
  device: string;
  os: string;
  browser: string;
};

/** Country headers set by common hosts and proxies. */
const COUNTRY_HEADERS = [
  "x-vercel-ip-country",
  "cf-ipcountry",
  "cloudfront-viewer-country",
  "x-country-code",
  "x-geo-country",
];

/**
 * Two-letter country code. Uses the host's geo header when there is one,
 * else the region in the browser's language (en-US → US), else null.
 */
function countryOf(h: Headers): string | null {
  for (const name of COUNTRY_HEADERS) {
    const v = h.get(name)?.trim().toUpperCase();
    if (v && /^[A-Z]{2}$/.test(v) && v !== "XX" && v !== "T1") return v;
  }
  const lang = h.get("accept-language")?.split(",")[0] ?? "";
  const region = lang.split(/[-_]/)[1]?.toUpperCase();
  return region && /^[A-Z]{2}$/.test(region) ? region : null;
}

function deviceOf(ua: string): string {
  if (/bot|crawler|spider|crawling/i.test(ua)) return "Bot";
  if (/iPad|Tablet|PlayBook|Silk|(Android(?!.*Mobile))/i.test(ua))
    return "Tablet";
  if (/Mobi|iPhone|iPod|Android.*Mobile|Windows Phone/i.test(ua))
    return "Mobile";
  return "Desktop";
}

function osOf(ua: string): string {
  if (/Windows/i.test(ua)) return "Windows";
  if (/iPhone|iPad|iPod/i.test(ua)) return "iOS";
  if (/Android/i.test(ua)) return "Android";
  if (/CrOS/i.test(ua)) return "ChromeOS";
  if (/Mac OS X|Macintosh/i.test(ua)) return "macOS";
  if (/Linux/i.test(ua)) return "Linux";
  return "Other";
}

function browserOf(ua: string): string {
  if (/Edg\//i.test(ua)) return "Edge";
  if (/OPR\/|Opera/i.test(ua)) return "Opera";
  if (/SamsungBrowser/i.test(ua)) return "Samsung Internet";
  if (/Firefox|FxiOS/i.test(ua)) return "Firefox";
  if (/Chrome|CriOS/i.test(ua)) return "Chrome";
  if (/Safari/i.test(ua)) return "Safari";
  return "Other";
}

/** Who is making the current request, from its headers. No IP is kept. */
export async function getVisitorInfo(): Promise<VisitorInfo> {
  const h = await headers();
  const ua = h.get("user-agent") ?? "";
  return {
    country: countryOf(h),
    device: deviceOf(ua),
    os: osOf(ua),
    browser: browserOf(ua),
  };
}

/** Hostname of a referrer URL, or null when it's empty or this site. */
export function referrerHost(raw: string | undefined, ownHost?: string | null) {
  if (!raw) return null;
  try {
    const host = new URL(raw).hostname.replace(/^www\./, "");
    if (!host || (ownHost && host === ownHost.split(":")[0])) return null;
    return host.slice(0, 120);
  } catch {
    return null;
  }
}
