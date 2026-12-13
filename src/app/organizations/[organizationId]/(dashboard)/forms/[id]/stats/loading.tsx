import { PageSpinner } from "@/components/ui/mac-spinner";
import { Skeleton } from "@/components/ui/skeleton";

const Block = ({ rows }: { rows: number }) => (
  <section className="flex flex-col gap-3">
    <div className="flex items-center justify-between">
      <Skeleton className="h-4 w-24" />
      <div className="flex gap-4">
        <Skeleton className="h-3 w-12" />
        <Skeleton className="h-3 w-16" />
      </div>
    </div>
    <div className="flex flex-col gap-1.5">
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="relative h-10 overflow-hidden rounded-lg bg-foreground/[0.03]"
        >
          <Skeleton
            className="absolute inset-y-0 left-0 rounded-lg"
            style={{ width: `${Math.max(10, 55 - i * 9)}%` }}
          />
        </div>
      ))}
    </div>
  </section>
);

/** Same shape as Stats: title, four figures, breakdown lists. */
export function PageSkeleton() {
  return (
    <div data-full-width className="mx-auto flex max-w-3xl flex-col gap-8">
      <div className="flex flex-col gap-1">
        <div className="flex h-8 items-center">
          <Skeleton className="h-6 w-20" />
        </div>
        <div className="flex h-5 items-center">
          <Skeleton className="h-3.5 w-56" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-6 border-b border-border/70 pb-8 md:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="flex flex-col gap-1">
            <div className="flex h-5 items-center">
              <Skeleton className="h-3.5 w-20" />
            </div>
            <div className="flex h-9 items-center">
              <Skeleton className="h-7 w-16" />
            </div>
          </div>
        ))}
      </div>
      <div className="grid gap-10 md:grid-cols-2">
        <Block rows={6} />
        <Block rows={3} />
        <Block rows={5} />
        <Block rows={5} />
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
  return SHOW_SKELETON ? <PageSkeleton /> : <PageSpinner />;
}
