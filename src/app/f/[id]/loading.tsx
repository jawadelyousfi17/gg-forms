import { PageSpinner } from "@/components/ui/mac-spinner";
import { Skeleton } from "@/components/ui/skeleton";

/** Same shape as the public form: icon, title, questions, Submit. */
export function PageSkeleton() {
  return (
    <div>
      <div className="h-16" />
      <div className="mx-auto max-w-2xl px-4">
        <Skeleton className="size-20 rounded-2xl" />
      </div>
      <div className="mx-auto max-w-2xl px-4 py-10">
        <div className="mb-6 flex flex-col gap-2">
          <div className="flex h-9 items-center">
            <Skeleton className="h-7 w-80" />
          </div>
          <div className="flex h-5 items-center">
            <Skeleton className="h-3.5 w-24" />
          </div>
        </div>
        <div className="flex flex-col gap-8">
          {[1, 3, 1, 3].map((opts, i) => (
            <div key={i} className="flex flex-col gap-2">
              <div className="flex h-7 items-center">
                <Skeleton className="h-4.5" style={{ width: [200, 260, 170, 230][i] }} />
              </div>
              <div className="flex flex-col gap-1.5">
                {Array.from({ length: opts }).map((_, j) => (
                  <Skeleton key={j} className="h-10 w-full rounded-lg" />
                ))}
              </div>
            </div>
          ))}
        </div>
        <Skeleton className="mt-8 h-10 w-24 rounded-lg" />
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
