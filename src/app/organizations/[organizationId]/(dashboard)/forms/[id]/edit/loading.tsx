import { PageSpinner } from "@/components/ui/mac-spinner";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * Same shape as the builder: icon, "Add cover", title, then questions
 * (a title and a field, or a title and a few options).
 */
export function PageSkeleton() {
  const questions = [1, 3, 1, 3];
  return (
    <div className="pt-[60px] pb-20">
      <Skeleton className="h-16 w-14 rounded-xl" />
      <Skeleton className="mt-3 h-9 w-[123px] rounded-lg" />
      <div className="mt-5 flex h-10 items-center">
        <Skeleton className="h-7 w-72" />
      </div>
      <div className="mt-5 flex flex-col gap-[38px]">
        {questions.map((options, i) => (
          <div key={i} className="flex flex-col gap-px">
            <div className="flex h-11 items-center">
              <Skeleton
                className="h-5"
                style={{ width: [180, 240, 150, 210][i] }}
              />
            </div>
            {options === 1 ? (
              <Skeleton className="h-10 w-full max-w-sm rounded-lg" />
            ) : (
              <div className="flex flex-col gap-2">
                {Array.from({ length: options }).map((_, j) => (
                  <Skeleton key={j} className="h-10 w-full max-w-md rounded-lg" />
                ))}
              </div>
            )}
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
  return SHOW_SKELETON ? <PageSkeleton /> : <PageSpinner />;
}
