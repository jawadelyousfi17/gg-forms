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
  <div className={cn("flex min-w-0 flex-col gap-1", className)}>
    <span className="text-sm text-muted-foreground">{title}</span>
    <span className="truncate text-2xl font-semibold tracking-tight tabular-nums">
      {value}
    </span>
  </div>
);
