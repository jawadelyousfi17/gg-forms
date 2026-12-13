import { Skeleton } from "@/components/ui/skeleton";

/** Rows shaped like FormCard: title, then "Status · submissions · age". */
export const FormRowsSkeleton = ({ count = 8 }: { count?: number }) => (
  <div className="-mx-3 flex flex-col gap-2">
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="flex flex-col gap-0.5 px-3 py-2.5">
        <div className="flex h-[22.5px] items-center">
          <Skeleton className="h-4" style={{ width: `${[38, 26, 44, 30, 22, 34][i % 6]}%` }} />
        </div>
        <div className="flex h-5 items-center">
          <Skeleton className="h-3.5 w-52" />
        </div>
      </div>
    ))}
  </div>
);
