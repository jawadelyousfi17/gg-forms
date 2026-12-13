import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "cn";
import { FileText } from "@/components/icons";

/** Buttons and fields shared by the pages outside a workspace. */
export const btn = {
  primary:
    "inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-3.5 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-70",
  ghost:
    "inline-flex h-9 items-center justify-center gap-1.5 rounded-lg px-3 text-sm font-medium text-foreground transition-colors hover:bg-slate-50 disabled:opacity-60 dark:hover:bg-white/[0.04]",
  danger:
    "inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-red-600 px-3.5 text-sm font-medium text-white transition-colors hover:bg-red-700 disabled:opacity-70",
};

export const fieldClass =
  "h-10 w-full rounded-lg border border-border/70 bg-background px-3 text-sm shadow-[0_1px_2px_rgba(15,23,42,0.04)] outline-none transition-[border-color,box-shadow] placeholder:text-muted-foreground/70 focus:border-blue-300 focus:ring-3 focus:ring-blue-500/10 disabled:bg-slate-50 disabled:text-muted-foreground dark:disabled:bg-white/[0.03]";

/** Brand mark, as on the sign-in pages. */
export const Brand = ({ href = "/organizations" }: { href?: string }) => (
  <Link href={href} className="flex items-center gap-2 text-sm font-semibold">
    <span className="flex size-7 items-center justify-center rounded-lg bg-blue-600 text-white">
      <FileText className="size-4" />
    </span>
    Transcendence Forms
  </Link>
);

/** Frame for pages outside a workspace: a plain top bar and one column. */
export const PageShell = ({
  right,
  children,
  width = "max-w-3xl",
}: {
  right?: ReactNode;
  children: ReactNode;
  width?: string;
}) => (
  <div className="flex min-h-svh flex-col bg-background">
    <header className="flex h-13 shrink-0 items-center justify-between gap-3 border-b border-border/60 px-4 md:px-6">
      <Brand />
      <div className="flex items-center gap-1">{right}</div>
    </header>
    <main className={cn("mx-auto flex w-full flex-1 flex-col gap-8 px-4 pt-10 pb-16", width)}>
      {children}
    </main>
  </div>
);

/** Page heading: title with a short line under it, action on the right. */
export const PageTitle = ({
  title,
  sub,
  action,
}: {
  title: string;
  sub?: ReactNode;
  action?: ReactNode;
}) => (
  <div className="flex items-center justify-between gap-3">
    <div className="flex min-w-0 flex-col">
      <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
      {sub && <span className="text-sm text-muted-foreground">{sub}</span>}
    </div>
    {action}
  </div>
);

/** Section heading inside a page. */
export const SectionTitle = ({
  children,
  tone,
}: {
  children: ReactNode;
  tone?: "danger";
}) => (
  <h2
    className={cn(
      "text-sm font-semibold",
      tone === "danger" && "text-red-600",
    )}
  >
    {children}
  </h2>
);
