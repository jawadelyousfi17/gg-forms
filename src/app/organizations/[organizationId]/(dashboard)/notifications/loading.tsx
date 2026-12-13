import { PageSpinner } from "@/components/ui/mac-spinner";
import { Skeleton } from "@/components/ui/skeleton";

/** Same shape as Notifications: header, then a bordered list. */
export function PageSkeleton() {
  return (
    <div className="space-y-8 pb-10">
      <header className="flex flex-col gap-4 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <div className="flex h-8 items-center">
            <Skeleton className="h-6 w-36" />
          </div>
          <div className="flex h-5 items-center">
            <Skeleton className="h-3.5 w-64" />
          </div>
        </div>
        <Skeleton className="h-8 w-32 rounded-md" />
      </header>
      <section className="space-y-2.5">
        <div className="flex h-5 items-center gap-2 px-0.5">
          <Skeleton className="h-3.5 w-14" />
          <Skeleton className="h-3 w-6" />
        </div>
        <div className="overflow-hidden rounded-xl border border-border/50">
          <ul className="divide-y divide-border/40">
            {Array.from({ length: 8 }).map((_, i) => (
              <li key={i} className="flex items-center gap-3.5 px-4 py-3">
                <Skeleton className="size-1.5 rounded-full" />
                <div className="flex min-w-0 flex-1 items-center gap-2">
                  <Skeleton className="h-3.5" style={{ width: [160, 200, 140, 180][i % 4] }} />
                  <Skeleton className="h-3 w-48" />
                </div>
                <Skeleton className="h-3 w-12" />
                <Skeleton className="size-8 rounded-md" />
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}

/**
 * Trial: a macOS-style spinner instead of the skeleton. The skeleton above
 * is kept; set SHOW_SKELETON to true to bring it back.
 */
const SHOW_SKELETON = false;

export default function Loading() {
  return SHOW_SKELETON ? <PageSkeleton /> : <PageSpinner />;
}
