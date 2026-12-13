import { cn } from "cn";

/** One number in the stats row: small label above a large value. */
export const StatCard = ({
  title,
  value,
  className,
}: {
  title: string;
  value: string;
  className?: string;
}) => (
  <div className={cn("flex min-w-0 flex-col gap-1 rounded-xl bg-blue-50/60 px-4 py-3 dark:bg-blue-500/10", className)}>
    <span className="text-sm text-muted-foreground">{title}</span>
    <span className="truncate text-2xl font-semibold tracking-tight text-blue-600 tabular-nums">
      {value}
    </span>
  </div>
);
