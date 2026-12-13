import { cn } from "cn";
import { SCALE_MAX, SCALE_MIN } from "../field-types";

export const ScaleResponse = ({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) => {
  const steps = Array.from(
    { length: SCALE_MAX - SCALE_MIN + 1 },
    (_, i) => SCALE_MIN + i,
  );

  return (
    <div className="flex w-fit max-w-full flex-col gap-1.5">
      <div role="radiogroup" aria-label="Scale" className="flex flex-wrap gap-1">
        {steps.map((n) => {
          const selected = value === String(n);
          return (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(selected ? "" : String(n))}
              className={cn(
                "flex size-9 items-center justify-center rounded-md border text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                selected
                  ? "border-primary bg-primary text-primary-foreground"
                  : "bg-background hover:bg-muted",
              )}
            >
              {n}
            </button>
          );
        })}
      </div>
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>Not likely</span>
        <span>Very likely</span>
      </div>
    </div>
  );
};
