import { Star } from "@/components/icons";
import { cn } from "cn";
import { useState } from "react";
import { RATING_MAX } from "../field-types";

export const RatingResponse = ({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) => {
  const [hover, setHover] = useState(0);
  const current = Number(value) || 0;
  const shown = hover || current;

  return (
    <div
      role="radiogroup"
      aria-label="Rating"
      className="flex w-fit items-center gap-1"
      onMouseLeave={() => setHover(0)}
    >
      {Array.from({ length: RATING_MAX }, (_, i) => i + 1).map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={current === n}
          aria-label={`${n} star${n > 1 ? "s" : ""}`}
          onMouseEnter={() => setHover(n)}
          onClick={() => onChange(current === n ? "" : String(n))}
          className="rounded-md p-1 outline-none transition-transform hover:scale-110 focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Star
            weight={n <= shown ? "fill" : "regular"}
            className={cn(
              "size-7 transition-colors",
              n <= shown ? "text-amber-400" : "text-muted-foreground/40",
            )}
          />
        </button>
      ))}
    </div>
  );
};
