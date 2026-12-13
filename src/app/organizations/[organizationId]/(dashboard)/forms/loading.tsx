import { PageSpinner } from "@/components/ui/mac-spinner";
import { Skeleton } from "@/components/ui/skeleton";
import { FormRowsSkeleton } from "@/components/skeletons/FormRowsSkeleton";

/** Same shape as FormList: title and count, search + filter, rows. */
export function PageSkeleton() {
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <div className="flex h-8 items-center">
            <Skeleton className="h-6 w-24" />
          </div>
          <div className="flex h-5 items-center">
            <Skeleton className="h-3.5 w-16" />
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <Skeleton className="size-9 rounded-lg" />
          <Skeleton className="size-9 rounded-lg" />
        </div>
      </div>
      <FormRowsSkeleton count={10} />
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
