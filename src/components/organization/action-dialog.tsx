"use client";

import { ReactNode } from "react";
import { cn } from "cn";
import { Spinner } from "@/components/ui/spinner";
import type { ActionState } from "@/hooks/use-action";
import type { ActionResult } from "@/types/organization.types";
import ErrorCard from "@/components/organization/error-card";

type ActionDialogProps = {
  dialog: ActionState;
  title: string;
  description?: string;
  submitLabel: string;
  onAction: () => Promise<ActionResult<unknown>>;
  variant?: "default" | "destructive";
  children?: ReactNode;
};

export default function ActionDialog({
  dialog,
  title,
  description,
  submitLabel,
  onAction,
  variant = "default",
  children,
}: ActionDialogProps) {
  if (!dialog.isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-black/10 p-4"
      onClick={dialog.close}
    >
      <form
        noValidate
        role="dialog"
        aria-label={title}
        className="w-full max-w-md overflow-hidden rounded-2xl bg-background shadow-[0_12px_40px_rgba(15,23,42,0.12)]"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => e.key === "Escape" && dialog.close()}
        onSubmit={(e) => {
          e.preventDefault();
          dialog.run(onAction);
        }}
      >
        <div className="flex flex-col gap-4 px-5 pt-5 pb-5">
          <div className="flex flex-col gap-1">
            <h2 className="text-base font-semibold">{title}</h2>
            {description && (
              <p className="text-sm text-muted-foreground">{description}</p>
            )}
          </div>
          {children}
          {dialog.error && <ErrorCard message={dialog.error} />}
        </div>

        <div className="flex justify-end gap-2 border-t border-border/70 bg-slate-50/60 px-5 py-3 dark:bg-white/[0.02]">
          <button
            type="button"
            onClick={dialog.close}
            className="h-9 rounded-lg px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-slate-100 hover:text-foreground dark:hover:bg-white/[0.06]"
          >
            Cancel
          </button>
          <button
            type="submit"
            autoFocus={!children}
            disabled={dialog.isPending}
            className={cn(
              "inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-sm font-medium text-white transition-colors disabled:opacity-70",
              variant === "destructive"
                ? "bg-red-600 hover:bg-red-700"
                : "bg-blue-600 hover:bg-blue-700",
            )}
          >
            {dialog.isPending && <Spinner className="size-4" />}
            {submitLabel}
          </button>
        </div>
      </form>
    </div>
  );
}
