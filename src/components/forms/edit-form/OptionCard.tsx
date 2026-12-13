import { QuestionType } from "@/generated/prisma/enums";
import { Plus, X } from "@/components/icons";
import { cn } from "cn";
import { useEffect, useRef } from "react";

const MAX_OPTIONS = 50;

/** The marker shown in front of an option, matching what respondents see. */
export const OptionMarker = ({
  type,
  index,
  muted,
}: {
  type: QuestionType;
  index: number;
  muted?: boolean;
}) => {
  const base = cn(
    "flex shrink-0 items-center justify-center border-2 transition-colors",
    muted ? "border-dashed border-muted-foreground/40" : "border-muted-foreground/40 bg-background group-focus-within/opt:border-blue-500",
  );
  if (type === "CHECKBOX") return <span className={cn(base, "size-4.5 rounded-[5px]")} />;
  if (type === "RADIO") return <span className={cn(base, "size-4.5 rounded-full")} />;
  return (
    <span className="flex shrink-0 items-center justify-center text-xs font-semibold text-muted-foreground tabular-nums group-focus-within/opt:text-blue-600">
      {muted ? <Plus className="size-3" /> : index + 1}
    </span>
  );
};

export const OptionsCard = ({
  type,
  options,
  onChange,
  onDelete,
  onInsert,
}: {
  type: QuestionType;
  options: string[];
  onChange: (value: string, index: number) => void;
  onDelete: (index: number) => void;
  /** Insert options at a position (Enter, paste, or "Add option"). */
  onInsert: (index: number, values: string[]) => void;
}) => {
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  /** Option to focus once the list has re-rendered after an edit. */
  const pendingFocus = useRef<number | null>(null);
  const setFocusIndex = (index: number) => {
    pendingFocus.current = index;
  };

  useEffect(() => {
    if (pendingFocus.current === null) return;
    inputs.current[pendingFocus.current]?.focus();
    pendingFocus.current = null;
  }, [options]);

  const seen = new Set<string>();
  const duplicate = options.map((o) => {
    const key = o.trim().toLowerCase();
    if (!key) return false;
    if (seen.has(key)) return true;
    seen.add(key);
    return false;
  });

  const canAdd = options.length < MAX_OPTIONS;

  const add = (at: number, values: string[] = [""]) => {
    const room = MAX_OPTIONS - options.length;
    if (room <= 0) return;
    const accepted = values.slice(0, room);
    onInsert(at, accepted);
    setFocusIndex(at + accepted.length - 1);
  };

  return (
    <div className="flex w-full max-w-[16rem] flex-col gap-1.5">
      {options.map((o, index) => (
        <div
          key={index}
          className={cn(
            "group/opt flex h-10 items-stretch overflow-hidden rounded-lg border border-border/70 bg-background shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-colors",
            "hover:bg-slate-50/60 dark:hover:bg-white/[0.03] focus-within:border-blue-300 focus-within:bg-background focus-within:ring-3 focus-within:ring-blue-500/10",
            duplicate[index] && "border-amber-400",
          )}
        >
          <span className="flex shrink-0 items-center justify-center pl-3 transition-colors group-focus-within/opt:text-blue-600">
            <OptionMarker type={type} index={index} />
          </span>
          <input
            ref={(el) => {
              inputs.current[index] = el;
            }}
            value={o}
            maxLength={100}
            placeholder={`Option ${index + 1}`}
            aria-label={`Option ${index + 1}`}
            className="h-full min-w-0 flex-1 bg-transparent px-3 font-normal outline-none placeholder:text-muted-foreground/60"
            onChange={(e) => onChange(e.target.value, index)}
            onPaste={(e) => {
              const lines = e.clipboardData
                .getData("text")
                .split(/\r?\n/)
                .map((l) => l.trim())
                .filter(Boolean);
              if (lines.length < 2) return;
              e.preventDefault();
              // The first line fills this option, the rest become new ones.
              onChange(o ? o + lines[0] : lines[0], index);
              add(index + 1, lines.slice(1));
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                if (canAdd) add(index + 1);
              } else if (
                e.key === "Backspace" &&
                o === "" &&
                options.length > 1
              ) {
                e.preventDefault();
                onDelete(index);
                setFocusIndex(Math.max(0, index - 1));
              } else if (e.key === "ArrowDown" && index < options.length - 1) {
                e.preventDefault();
                inputs.current[index + 1]?.focus();
              } else if (e.key === "ArrowUp" && index > 0) {
                e.preventDefault();
                inputs.current[index - 1]?.focus();
              }
            }}
          />
          {duplicate[index] && (
            <span className="mr-1.5 shrink-0 self-center rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-medium text-amber-800 dark:bg-amber-900/40 dark:text-amber-200">
              Duplicate
            </span>
          )}
          <button
            type="button"
            aria-label={`Remove option ${index + 1}`}
            disabled={options.length === 1}
            onClick={() => {
              onDelete(index);
              setFocusIndex(Math.max(0, index - 1));
            }}
            className="mr-1.5 flex size-7 shrink-0 self-center items-center justify-center rounded-md text-muted-foreground opacity-0 transition hover:bg-muted hover:text-foreground focus-visible:opacity-100 group-hover/opt:opacity-100 group-focus-within/opt:opacity-100 disabled:hidden"
          >
            <X className="size-4" />
          </button>
        </div>
      ))}

      {canAdd && (
        <button
          type="button"
          onClick={() => add(options.length)}
          className="group/add flex h-10 items-stretch overflow-hidden rounded-lg border border-dashed border-border text-muted-foreground transition-colors hover:border-blue-300 hover:text-blue-600"
        >
          <span className="flex w-10 shrink-0 items-center justify-center border-r border-dashed border-border transition-colors group-hover/add:border-blue-300">
            <Plus className="size-4" />
          </span>
          <span className="flex items-center px-4">Add option</span>
        </button>
      )}
    </div>
  );
};
