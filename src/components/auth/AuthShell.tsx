"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { cn } from "cn";
import {
  CircleAlert,
  Eye,
  EyeOff,
  FileText,
} from "@/components/icons";

/** Page frame for login and sign-up: white, one centered column with the brand mark. */
export const AuthShell = ({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
}) => (
  <div className="flex min-h-svh flex-col bg-background">
    <main className="flex flex-1 items-start justify-center px-5 pt-[14vh] pb-16">
      <div className="flex w-full max-w-sm flex-col gap-6">
        <div className="flex flex-col gap-1">
          <Link
            href="/"
            aria-label="Transcendence Forms"
            className="mb-4 flex size-10 items-center justify-center rounded-xl bg-blue-600 text-white"
          >
            <FileText className="size-5" />
          </Link>
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          <p className="text-sm text-muted-foreground">{subtitle}</p>
        </div>
        {children}
        <p className="text-sm text-muted-foreground">{footer}</p>
      </div>
    </main>
  </div>
);

/** "or" line between Google and the email form. */
export const AuthDivider = () => (
  <div className="flex items-center gap-3 text-xs text-muted-foreground">
    <span className="h-px flex-1 bg-border/70" />
    or
    <span className="h-px flex-1 bg-border/70" />
  </div>
);

/** Error note in the builder's style. */
export const AuthError = ({ message }: { message: string }) =>
  message ? (
    <p
      role="alert"
      className="flex items-center gap-1.5 rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-600 dark:bg-red-500/10 dark:text-red-400"
    >
      <CircleAlert className="size-4 shrink-0" />
      {message}
    </p>
  ) : null;

/** Labelled field; password fields get a show/hide toggle. */
export const AuthField = ({
  id,
  label,
  type = "text",
  hint,
  ...input
}: {
  id: string;
  label: string;
  type?: string;
  hint?: string;
} & Omit<React.ComponentProps<"input">, "id" | "type">) => {
  const [shown, setShown] = useState(false);
  const isPassword = type === "password";
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <div className="group/field flex h-10 items-stretch overflow-hidden rounded-lg border border-border/70 bg-background shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-colors focus-within:border-blue-300 focus-within:ring-3 focus-within:ring-blue-500/10">
        <input
          id={id}
          type={isPassword && shown ? "text" : type}
          aria-describedby={hint ? `${id}-hint` : undefined}
          className="min-w-0 flex-1 bg-transparent px-3 text-sm outline-none placeholder:text-muted-foreground/70"
          {...input}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShown((v) => !v)}
            aria-label={shown ? "Hide password" : "Show password"}
            className="flex w-10 shrink-0 items-center justify-center text-muted-foreground hover:text-foreground"
          >
            {shown ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        )}
      </div>
      {hint && (
        <p id={`${id}-hint`} className="text-xs text-muted-foreground">
          {hint}
        </p>
      )}
    </div>
  );
};

/** Main submit button: flat blue. */
export const AuthSubmit = ({
  busy,
  children,
  className,
}: {
  busy: boolean;
  children: ReactNode;
  className?: string;
}) => (
  <button
    type="submit"
    disabled={busy}
    className={cn(
      "flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-blue-600 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-70",
      className,
    )}
  >
    {children}
  </button>
);

export const authLinkClass =
  "font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400";
