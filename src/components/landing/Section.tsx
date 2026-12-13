import type { ReactNode } from "react";
import type { Icon } from "@/components/icons";

/** Section heading shared by the landing sections. */
export const SectionHead = ({
  title,
  sub,
}: {
  title: string;
  sub: string;
}) => (
  <div className="flex max-w-xl flex-col gap-2">
    <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
      {title}
    </h2>
    <p className="text-base text-muted-foreground">{sub}</p>
  </div>
);

/** Round solid icon, like the workspace icon in the app. */
export const IconDot = ({
  icon: I,
  tone = "blue",
}: {
  icon: Icon;
  tone?: "blue" | "slate";
}) => (
  <span
    className={
      tone === "blue"
        ? "flex size-9 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white"
        : "flex size-9 shrink-0 items-center justify-center rounded-full bg-slate-200/80 text-slate-600 dark:bg-white/10 dark:text-slate-300"
    }
  >
    <I className="size-[18px]" />
  </span>
);

/** Soft grey card, like the form rows in the app. */
export const Card = ({ children }: { children: ReactNode }) => (
  <div className="flex flex-col gap-3 rounded-2xl bg-slate-50 p-5 dark:bg-white/[0.03]">
    {children}
  </div>
);
