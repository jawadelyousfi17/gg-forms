import { PageSpinner } from "@/components/ui/mac-spinner";
import { Skeleton } from "@/components/ui/skeleton";

/** Same shape as Insights: title, then questions with option bars. */
export function InsightsSkeleton() {
  const bars = [62, 48, 40, 30, 22];
  return (
    <div data-full-width className="mx-auto flex max-w-3xl flex-col">
      <div className="flex flex-col gap-1 pb-8">
        <div className="flex h-8 items-center">
          <Skeleton className="h-6 w-28" />
        </div>
        <div className="flex h-5 items-center">
          <Skeleton className="h-3.5 w-64" />
        </div>
      </div>
      {Array.from({ length: 3 }).map((_, q) => (
        <section key={q} className="flex flex-col gap-5 py-8">
          <div className="flex items-center justify-between gap-4">
            <Skeleton className="h-4 w-56" />
            <div className="flex items-center gap-5">
              <Skeleton className="h-3.5 w-28" />
              <Skeleton className="h-3.5 w-20" />
            </div>
          </div>
          <div className="flex flex-col gap-2">
            {bars.slice(0, 5 - q).map((w, i) => (
              <div
                key={i}
                className="relative h-12 overflow-hidden rounded-xl bg-foreground/[0.04]"
              >
                <Skeleton
                  className="absolute inset-y-0 left-0 rounded-xl"
                  style={{ width: `${w - q * 6}%` }}
                />
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

/**
 * Trial: a macOS-style spinner instead of the skeleton. The skeleton above
 * is kept; set SHOW_SKELETON to true to bring it back.
 */
const SHOW_SKELETON = false;

export default function Loading() {
  return SHOW_SKELETON ? <InsightsSkeleton /> : <PageSpinner />;
}
