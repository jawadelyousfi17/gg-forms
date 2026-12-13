"use client";

import type { FormItem } from "@/types/forms.types";

import { createNewForm } from "@/server/actions/form.actions";
import { Button } from "../ui/button";
import {
  ArrowUpDown,
  Check,
  FilePlus,
  Funnel,
  Plus,
  Search,
  X,
} from "@/components/icons";
import { useEffect, useRef, useState, useTransition } from "react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { cn } from "cn";
import { toast } from "react-hot-toast";
import { useForm } from "@/contexts/FormActionsContext";
import FormCard from "./form-list/FormCard";
import { Spinner } from "../ui/spinner";
import { PageSpinner } from "@/components/ui/mac-spinner";

const STATUSES = [
  { value: "ALL", label: "All forms", dot: null },
  { value: "PUBLISHED", label: "Live", dot: "bg-blue-500" },
  { value: "DRAFT", label: "Draft", dot: "bg-blue-500" },
  { value: "CLOSED", label: "Closed", dot: "bg-slate-400" },
] as const;

const FormsList = ({
  forms,
  orgId,
  isAdmin,
}: {
  forms: FormItem[];
  orgId: string;
  isAdmin: boolean;
}) => {
  const router = useRouter();

  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [filtering, startTransition] = useTransition();

  const activeFilter = searchParams.get("status") ?? "ALL";
  const searchQuery = searchParams.get("q");
  const dateFilter = searchParams.get("date") === "asc" ? "asc" : "desc";

  const [loading, setLoading] = useState(false);
  const [val, setVal] = useState(searchQuery ?? "");

  const updateUrl = (key: string, value: string) => {
    // Read the live address, not the render's copy: a delayed search must
    // keep a filter picked a moment earlier.
    const params = new URLSearchParams(window.location.search);
    if (value === "" || value === "ALL") params.delete(key);
    else params.set(key, value);

    if (key !== "page") params.delete("page");

    startTransition(() => {
      router.push(pathname + "?" + params.toString());
    });
  };

  const handleNewForm = async () => {
    setLoading(true);
    const res = await createNewForm({
      orgId: orgId,
    });
    if (!res.status) {
      toast.error("Failed to create the form");
    } else {
      router.push(pathname + "/" + res.form?.id + "/edit");
    }
    setLoading(false);
  };

  const { setActions } = useForm();

  useEffect(() => {
    setActions({
      page: "list",
      onCreate: handleNewForm,
      creating: loading,
      orgId: orgId,
      canCreate: isAdmin,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, orgId, pathname, isAdmin]);

  useEffect(() => {
    return () => setActions(null);
  }, [setActions]);

  // Search as you type (short pause), Enter searches right away.
  const debounce = useRef<ReturnType<typeof setTimeout> | null>(null);
  const search = (value: string, now = false) => {
    setVal(value);
    if (debounce.current) clearTimeout(debounce.current);
    if ((searchQuery ?? "") === value.trim()) return;
    if (now) updateUrl("q", value.trim());
    else
      debounce.current = setTimeout(() => updateUrl("q", value.trim()), 350);
  };

  const total = forms[0]?.totalForms ?? 0;
  const hasFilters =
    activeFilter !== "ALL" || Boolean(searchQuery) || dateFilter === "asc";
  const clearFilters = () => {
    setVal("");
    startTransition(() => router.push(pathname));
  };

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-5">
      {/* Header: title and count, then search and filter as icons */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <h1 className="text-2xl font-semibold tracking-tight">Forms</h1>
          {!filtering && (hasFilters || total > 0) && (
            <span className="truncate text-sm text-muted-foreground">
              {total} {total === 1 ? "form" : "forms"}
              {searchQuery && (
                <>
                  {" "}matching{" "}
                  <span className="font-medium text-foreground">
                    &ldquo;{searchQuery}&rdquo;
                  </span>
                </>
              )}
              {hasFilters && (
                <>
                  {" · "}
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400"
                  >
                    Clear filters
                  </button>
                </>
              )}
            </span>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {/* Search: an icon that grows into a field when focused */}
          <label
            className={cn(
              "group/search relative flex h-9 cursor-text items-center overflow-hidden rounded-lg border bg-background transition-[width,border-color,box-shadow] duration-200 ease-out",
              "w-9 focus-within:w-56 focus-within:border-blue-300 focus-within:ring-3 focus-within:ring-blue-500/15 sm:focus-within:w-64",
              val && "w-56 sm:w-64",
            )}
          >
            <Search className="pointer-events-none absolute left-2.5 size-4 text-muted-foreground group-focus-within/search:text-blue-500" />
            <input
              value={val}
              onChange={(e) => search(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") search(val, true);
                if (e.key === "Escape") {
                  if (val) search("", true);
                  else e.currentTarget.blur();
                }
              }}
              placeholder="Search forms..."
              aria-label="Search forms"
              className="h-full w-full bg-transparent pr-8 pl-8.5 text-sm outline-none placeholder:text-muted-foreground/70"
            />
            {filtering ? (
              <Spinner className="absolute right-2.5 size-3.5 text-muted-foreground" />
            ) : (
              val && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => search("", true)}
                  className="absolute right-1.5 flex size-6 items-center justify-center rounded-md text-muted-foreground hover:bg-foreground/[0.06] hover:text-foreground"
                >
                  <X className="size-3.5" />
                </button>
              )
            )}
          </label>

          {/* Filter: status and sort in a small popup */}
          <Popover>
            <PopoverTrigger asChild>
              <button
                type="button"
                aria-label="Filter forms"
                className="relative flex size-9 items-center justify-center rounded-lg border bg-background text-muted-foreground transition-colors hover:text-foreground data-[state=open]:border-blue-300 data-[state=open]:text-blue-600"
              >
                <Funnel className="size-4" />
                {(activeFilter !== "ALL" || dateFilter === "asc") && (
                  <span className="absolute -top-1 -right-1 size-2.5 rounded-full border-2 border-background bg-blue-500" />
                )}
              </button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-60 gap-0 p-1.5">
              <span className="px-2.5 pt-1.5 pb-1 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                Status
              </span>
              {STATUSES.map((status) => {
                const active = activeFilter === status.value;
                return (
                  <button
                    key={status.value}
                    type="button"
                    onClick={() => updateUrl("status", status.value)}
                    className="flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm transition-colors hover:bg-slate-50 dark:hover:bg-white/[0.04]"
                  >
                    <span
                      className={cn(
                        "size-2 rounded-full",
                        status.dot ?? "bg-foreground/25",
                      )}
                    />
                    <span className={cn(active && "font-medium")}>
                      {status.label}
                    </span>
                    {active && <Check className="ml-auto size-4 text-blue-500" />}
                  </button>
                );
              })}
              <div className="my-1.5 h-px bg-foreground/[0.07]" />
              <span className="px-2.5 pt-1 pb-1 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                Sort
              </span>
              {(
                [
                  ["desc", "Newest first"],
                  ["asc", "Oldest first"],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => updateUrl("date", value === "desc" ? "" : value)}
                  className="flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm transition-colors hover:bg-slate-50 dark:hover:bg-white/[0.04]"
                >
                  <ArrowUpDown className="size-3.5 text-muted-foreground" />
                  <span className={cn(dateFilter === value && "font-medium")}>
                    {label}
                  </span>
                  {dateFilter === value && (
                    <Check className="ml-auto size-4 text-blue-500" />
                  )}
                </button>
              ))}
            </PopoverContent>
          </Popover>
        </div>
      </div>

      {/* List */}
      {filtering ? (
        <PageSpinner />
      ) : forms.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed bg-background px-6 py-14 text-center">
          <span className="flex size-12 items-center justify-center rounded-xl border bg-background text-blue-500 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
            {hasFilters ? <Search className="size-5" /> : <FilePlus className="size-5" />}
          </span>
          <div className="flex flex-col gap-1">
            <span className="font-semibold">
              {hasFilters ? "No forms match these filters" : "No forms yet"}
            </span>
            <span className="text-muted-foreground">
              {hasFilters
                ? "Try another search or status."
                : "Create your first form and start collecting answers."}
            </span>
          </div>
          {hasFilters ? (
            <Button variant="outline" onClick={clearFilters}>
              Clear filters
            </Button>
          ) : (
            isAdmin && (
              <Button onClick={handleNewForm} disabled={loading}>
                {loading ? <Spinner /> : <Plus />} New form
              </Button>
            )
          )}
        </div>
      ) : (
        <div>
          <div className="-mx-3 flex flex-col gap-2">
            {forms.map((form) => (
              <FormCard
                key={form.id}
                form={form}
                orgId={orgId}
                isAdmin={isAdmin}
              />
            ))}
          </div>
        </div>
      )}

    </div>
  );
};

export default FormsList;
