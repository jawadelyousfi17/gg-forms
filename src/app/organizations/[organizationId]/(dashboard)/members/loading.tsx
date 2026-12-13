import { PageSpinner } from "@/components/ui/mac-spinner";
import { Skeleton } from "@/components/ui/skeleton";

const Row = () => (
  <li className="p-4">
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 md:grid-cols-[minmax(0,1fr)_auto_auto] lg:grid-cols-[minmax(0,1fr)_6rem_10rem_2.5rem] lg:gap-6">
      <div className="flex min-w-0 items-center gap-4">
        <Skeleton className="size-8 rounded-full" />
        <div className="flex flex-col gap-1.5">
          <Skeleton className="h-3.5 w-32" />
          <Skeleton className="h-3 w-44" />
        </div>
      </div>
      <Skeleton className="hidden h-3.5 w-16 md:block" />
      <Skeleton className="hidden h-3 w-24 lg:block" />
      <Skeleton className="size-8 justify-self-end rounded-md" />
    </div>
  </li>
);

/** Same shape as Members: header, members list, invitations list. */
export function PageSkeleton() {
  return (
    <div className="space-y-6 pb-10">
      <header className="flex flex-col gap-4 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <div className="flex h-8 items-center">
            <Skeleton className="h-6 w-28" />
          </div>
          <div className="flex h-5 items-center">
            <Skeleton className="h-3.5 w-56" />
          </div>
        </div>
        <Skeleton className="h-9 w-28 rounded-lg" />
      </header>
      {[3, 1].map((rows, s) => (
        <section key={s} className="space-y-3">
          <div className="flex h-5 items-center gap-2">
            <Skeleton className="h-3.5 w-24" />
            <Skeleton className="h-5 w-6 rounded-full" />
          </div>
          <div className="rounded-lg border">
            <ul className="divide-y">
              {Array.from({ length: rows }).map((_, i) => (
                <Row key={i} />
              ))}
            </ul>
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
  return SHOW_SKELETON ? <PageSkeleton /> : <PageSpinner />;
}
