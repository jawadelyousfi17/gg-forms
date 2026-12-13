import { cn } from "cn";
import { Check, X } from "@/components/icons";
import { YES_NO_VALUES } from "../field-types";

export const YesNoResponse = ({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) => {
  return (
    <div role="radiogroup" className="flex w-fit gap-2">
      {YES_NO_VALUES.map((option) => {
        const selected = value === option;
        const Icon = option === "Yes" ? Check : X;
        return (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(selected ? "" : option)}
            className={cn(
              "flex h-10 min-w-24 items-center justify-center gap-2 rounded-lg border px-4 font-medium shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-colors outline-none focus-visible:ring-3 focus-visible:ring-blue-500/15",
              selected
                ? "border-blue-300 bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300"
                : "border-border/70 bg-background hover:bg-slate-50 dark:hover:bg-white/[0.03]",
            )}
          >
            <Icon className="size-4" />
            {option}
          </button>
        );
      })}
    </div>
  );
};
