import type { FormResponse } from "@/types/forms.types";
import { cn, showAnswer, timeAgo } from "@/lib/utils";
import {
  ArrowUpDown,
  Check,
  Download,
  Funnel,
  Search,
  SquareCheckBig,
  X,
} from "@/components/icons";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { SubmissionDetails } from "@/components/forms/form-submissions/SubmissionDetails";
import { StatCard } from "@/components/forms/form-submissions/StatCard";
import { useSubmission } from "@/hooks/useSubmission";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const STATUS_WORD = {
  PUBLISHED: { label: "Live", className: "text-blue-600 dark:text-blue-400" },
  DRAFT: { label: "Draft", className: "text-amber-600 dark:text-amber-400" },
  CLOSED: { label: "Closed", className: "text-muted-foreground" },
} as const;

export const SubmissionsTab = ({
  form,
  visits,
  canDelete,
}: {
  form: FormResponse;
  visits: number;
  canDelete: boolean;
}) => {
  const {
    search,
    setSearch,
    activeSubmission,
    filteredSubmissions,
    filtering,
    setDeletedId,
    setActiveSubmission,
    rate,
    dateFilter,
    setDateFilter,
    handleRowClick,
    handleExport,
    updateUrl,
    deletedId,
    selecting,
    selectedIds,
    allSelected,
    selectAll,
    setSelctedIds,
    setSelecting,
  } = useSubmission({ form, visits });

  const status = STATUS_WORD[form.status];
  const selectedCount = Object.values(selectedIds).filter(Boolean).length;

  return (
    <section className={cn("min-w-0 space-y-8", filtering && "opacity-50")}>
      <SubmissionDetails
        setDeleted={setDeletedId}
        canDelete={canDelete}
        setAnswers={setActiveSubmission}
        form={form}
        questions={form.questions}
        answers={activeSubmission}
      />

      {/* Header: title and status, then the tools as icons */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <h1 className="truncate text-2xl font-semibold tracking-tight">
            {form.title || "Untitled"}
          </h1>
          <span className="text-sm text-muted-foreground">
            <span className={cn("font-medium", status.className)}>
              {status.label}
            </span>
            {" · "}
            {form.total} {form.total === 1 ? "submission" : "submissions"}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {/* Search: an icon that grows into a field when focused */}
          <label
            className={cn(
              "group/search relative flex h-9 cursor-text items-center overflow-hidden rounded-lg border bg-background transition-[width,border-color,box-shadow] duration-200 ease-out",
              "w-9 focus-within:w-56 focus-within:border-blue-300 focus-within:ring-3 focus-within:ring-blue-500/15 sm:focus-within:w-64",
              search && "w-56 sm:w-64",
            )}
          >
            <Search className="pointer-events-none absolute left-2.5 size-4 text-muted-foreground group-focus-within/search:text-blue-500" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  if (search) setSearch("");
                  else e.currentTarget.blur();
                }
              }}
              placeholder="Search answers..."
              aria-label="Search answers"
              className="h-full w-full bg-transparent pr-8 pl-8.5 text-sm outline-none placeholder:text-muted-foreground/70"
            />
            {search && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearch("")}
                className="absolute right-1.5 flex size-6 items-center justify-center rounded-md text-muted-foreground hover:bg-foreground/[0.06] hover:text-foreground"
              >
                <X className="size-3.5" />
              </button>
            )}
          </label>

          {/* Sort */}
          <Popover>
            <PopoverTrigger asChild>
              <button
                type="button"
                aria-label="Sort submissions"
                className="relative flex size-9 items-center justify-center rounded-lg border bg-background text-muted-foreground transition-colors hover:text-foreground data-[state=open]:border-blue-300 data-[state=open]:text-blue-600"
              >
                <Funnel className="size-4" />
                {dateFilter === "asc" && (
                  <span className="absolute -top-1 -right-1 size-2.5 rounded-full border-2 border-background bg-blue-500" />
                )}
              </button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-56 gap-0 p-1.5">
              <span className="px-2.5 pt-1.5 pb-1 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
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
                  onClick={() => {
                    setDateFilter(value);
                    updateUrl("date", value);
                  }}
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

          {/* Select rows */}
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                aria-pressed={selecting}
                aria-label="Select submissions"
                onClick={() => setSelecting((prev) => !prev)}
                className={cn(
                  "flex size-9 items-center justify-center rounded-lg border bg-background transition-colors",
                  selecting
                    ? "border-blue-300 text-blue-600"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <SquareCheckBig className="size-4" />
              </button>
            </TooltipTrigger>
            <TooltipContent>
              {selecting ? "Stop selecting" : "Select submissions"}
            </TooltipContent>
          </Tooltip>

          {/* Export */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                disabled={selecting && selectedCount === 0}
                className="flex h-9 items-center gap-2 rounded-lg border bg-background px-3 text-sm font-medium transition-colors hover:bg-slate-50 disabled:opacity-50 data-[state=open]:bg-slate-50 dark:hover:bg-white/[0.04]"
              >
                <Download className="size-4 text-muted-foreground" />
                <span className="hidden sm:inline">
                  {selecting ? `Export ${selectedCount}` : "Export"}
                </span>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => handleExport("csv")}>
                Export as CSV
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport("json")}>
                Export as JSON
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Stats: a plain row of numbers */}
      <div className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3 lg:grid-cols-5">
        <StatCard value={String(form.total)} title="Submissions" />
        <StatCard value={String(form.last7days)} title="Last 7 days" />
        <StatCard value={`${String(rate)}%`} title="Completion rate" />
        <StatCard
          value={
            form.lastSubmission ? `${timeAgo(form.lastSubmission)} ago` : "—"
          }
          title="Last submission"
        />
        <StatCard value={String(visits)} title="Visits" />
      </div>

      <div className="-mx-5 md:-mx-8">
        <Table containerClassName="overflow-visible">
          <TableHeader className="sticky top-13 z-10 bg-background [&_tr]:border-b [&_tr]:hover:bg-transparent">
            <TableRow>
              {selecting && (
                <TableHead className="w-14 py-3 pl-5 md:pl-8 pr-4 [&:has([role=checkbox])]:pr-4">
                  <span className="flex items-center justify-center">
                    <Checkbox
                      className="cursor-pointer"
                      checked={allSelected()}
                      onCheckedChange={(value) => selectAll(value === true)}
                    />
                  </span>
                </TableHead>
              )}
              <TableHead
                className={cn(
                  "h-11 text-xs font-medium text-muted-foreground",
                  "first:pl-5 md:first:pl-8 last:pr-5 md:last:pr-8",
                )}
              >
                Submitted
              </TableHead>

              {form.questions.map((question) => (
                <TableHead
                  key={question.id}
                  className={cn(
                    "h-11 text-xs font-medium text-muted-foreground",
                    "first:pl-5 md:first:pl-8 last:pr-5 md:last:pr-8",
                  )}
                >
                  <span className="flex max-w-60 items-center gap-2">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <span className="truncate">{question.label}</span>
                      </TooltipTrigger>
                      <TooltipContent className="max-w-80 whitespace-normal">
                        {question.label}
                      </TooltipContent>
                    </Tooltip>
                    {question.deletedAt && (
                      <span className="shrink-0 text-xs text-muted-foreground">
                        (Deleted)
                      </span>
                    )}
                  </span>
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredSubmissions.map((submission) => (
              <TableRow
                key={submission.id}
                className={cn(
                  "cursor-pointer border-b border-border/60 transition-colors hover:bg-slate-50 dark:hover:bg-white/[0.03]",
                  selecting && selectedIds[submission.id] && "bg-blue-500/[0.04]",
                  submission.id === deletedId && "opacity-15 blur-3xl",
                )}
                onClick={() => {
                  if (!selecting) handleRowClick(submission);
                  else
                    setSelctedIds((prev) => ({
                      ...prev,
                      [submission.id]: !prev[submission.id],
                    }));
                }}
              >
                {selecting && (
                  <TableCell className="w-14 pl-5 md:pl-8 pr-4 [&:has([role=checkbox])]:pr-4">
                    <span className="flex items-center justify-center">
                      <Checkbox
                        checked={selectedIds[submission.id]}
                        className="cursor-pointer"
                      />
                    </span>
                  </TableCell>
                )}
                <TableCell
                  className={cn(
                    "whitespace-nowrap text-muted-foreground",
                    !selecting &&
                      "first:pl-5 md:first:pl-8 last:pr-5 md:last:pr-8",
                  )}
                >
                  {timeAgo(submission.submittedAt)} ago
                </TableCell>
                {form.questions.map((question, index) => {
                  const answer = submission.answers.find(
                    (a) => a.questionId === question.id,
                  );
                  return (
                    <TableCell
                      className={cn(
                        "max-w-60 truncate py-3.5",
                        "first:pl-5 md:first:pl-8 last:pr-5 md:last:pr-8",
                      )}
                      key={answer ? answer.id : index}
                    >
                      {showAnswer(answer)}
                    </TableCell>
                  );
                })}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </section>
  );
};

export default SubmissionsTab;
