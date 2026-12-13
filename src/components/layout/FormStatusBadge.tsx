import { cn } from "@/lib/utils";
import type { FormStatus } from "./types";

const statusStyles: Record<FormStatus, { label: string; className: string; dot: string }> = {
  PUBLISHED: {
    label: "Published",
    className: "border-success/30 bg-success-subtle text-success-fg",
    dot: "bg-success",
  },
  DRAFT: {
    label: "Draft",
    className: "border-border bg-secondary text-muted-foreground",
    dot: "border border-muted-foreground",
  },
  CLOSED: {
    label: "Closed",
    className: "border-warning/30 bg-warning-subtle text-warning-fg",
    dot: "bg-warning",
  },
};

export function FormStatusBadge({ status }: { status: FormStatus }) {
  const config = statusStyles[status];

  return (
    <span className={cn("inline-flex h-5 items-center gap-1.5 rounded-md border px-1.5 text-micro font-medium", config.className)}>
      <span aria-hidden className={cn("size-1.5 rounded-full", config.dot)} />
      {config.label}
    </span>
  );
}
