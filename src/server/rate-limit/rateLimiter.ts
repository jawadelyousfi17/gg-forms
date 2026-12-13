import "server-only";
import { headers } from "next/headers";

const MAX_PER_MINUTE = 5;
const WINDOW_MS = 60_000;

const records: Record<string, number[]> = {};

const getIp = async () => {
  const forwarded = (await headers()).get("x-forwarded-for");
  return forwarded?.split(",").at(-1)?.trim() || "unknown";
};

export const isRateLimited = async (formId: string) => {
  const key = `${await getIp()}:${formId}`;
  const now = Date.now();

  for (const k in records)
    if (now - records[k].at(-1)! >= WINDOW_MS) delete records[k];

  const recent = (records[key] ?? []).filter((t) => now - t < WINDOW_MS);

  if (recent.length >= MAX_PER_MINUTE) {
    records[key] = recent;
    return true;
  }

  recent.push(now);
  records[key] = recent;
  return false;
};
