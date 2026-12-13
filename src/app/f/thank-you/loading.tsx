import { PageSpinner } from "@/components/ui/mac-spinner";
import { Skeleton } from "@/components/ui/skeleton";

export function PageSkeleton() {
  return (
    <div className="flex flex-col items-center gap-4 px-6 py-14">
      <div className="flex flex-col items-center gap-2">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-4 w-56" />
      </div>
      <Skeleton className="mt-2 h-10 w-32" />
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
