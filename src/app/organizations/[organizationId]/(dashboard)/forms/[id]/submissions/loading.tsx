import { PageSpinner } from "@/components/ui/mac-spinner";
import { Skeleton } from "@/components/ui/skeleton";

/** Same shape as the submissions page: header, five figures, full-width table. */
export function SubmissionsSkeleton() {
  const widths = [96, 160, 200, 230, 150, 190, 60, 120, 140];
  return (
    <div data-full-width className="space-y-8">
      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-col">
          <div className="flex h-8 items-center">
            <Skeleton className="h-6 w-80" />
          </div>
          <div className="mt-1 flex h-5 items-center">
            <Skeleton className="h-3.5 w-32" />
          </div>
        </div>
        <div className="flex gap-1.5">
          <Skeleton className="size-9 rounded-lg" />
          <Skeleton className="size-9 rounded-lg" />
          <Skeleton className="size-9 rounded-lg" />
          <Skeleton className="h-9 w-24 rounded-lg" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3 lg:grid-cols-5">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex flex-col gap-1">
            <div className="flex h-5 items-center">
              <Skeleton className="h-3.5 w-24" />
            </div>
            <div className="flex h-8 items-center">
              <Skeleton className="h-6 w-14" />
            </div>
          </div>
        ))}
      </div>

      <div className="-mx-5 overflow-hidden md:-mx-8">
        <div className="flex h-11 items-center gap-6 border-b border-border/60 px-5 md:px-8">
          {widths.map((w, i) => (
            <Skeleton key={i} className="h-3 shrink-0" style={{ width: w * 0.6 }} />
          ))}
        </div>
        {Array.from({ length: 10 }).map((_, r) => (
          <div
            key={r}
            className="flex h-[49px] items-center gap-6 border-b border-border/60 px-5 md:px-8"
          >
            {widths.map((w, i) => (
              <Skeleton
                key={i}
                className="h-3.5 shrink-0"
                style={{ width: w * (0.45 + ((r + i) % 3) * 0.15) }}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Trial: a macOS-style spinner instead of the skeleton. The skeleton above
 * is kept; set SHOW_SKELETON to true to bring it back.
 */
const SHOW_SKELETON = false;

export default function Loading() {
  return SHOW_SKELETON ? <SubmissionsSkeleton /> : <PageSpinner />;
}
