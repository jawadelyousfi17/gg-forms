import { ReactNode } from "react";

type SectionProps = {
  title: string;
  count: number;
  emptyText: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
};

export default function Section({
  title,
  count,
  emptyText,
  description,
  action,
  children,
}: SectionProps) {
  return (
    <section className="space-y-3">
      <div className="flex items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-medium">{title}</h2>
            <span className="px-2 py-0.5 rounded-full bg-secondary text-xs">
              {count}
            </span>
          </div>
          {description && (
            <p className="text-xs text-muted-foreground">{description}</p>
          )}
        </div>
        {action}
      </div>

      <div className="rounded-lg border">
        <ul className="divide-y">
          {count === 0 ? (
            <li className="p-6 text-center text-xs text-muted-foreground">
              {emptyText}
            </li>
          ) : (
            children
          )}
        </ul>
      </div>
    </section>
  );
}
