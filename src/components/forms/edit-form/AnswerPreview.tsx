import { QuestionType } from "@/generated/prisma/enums";
import { PLACEHOLDER_TYPE } from "@/types/forms.types";
import { RatingResponse } from "../responses/RatingResponse";
import { ScaleResponse } from "../responses/ScaleResponse";
import { YesNoResponse } from "../responses/YesNoResponse";
import { cn } from "cn";

const noop = () => {};

/** Non-interactive widget shown in the editor for types with no placeholder. */
const InertPreview = ({ children }: { children: React.ReactNode }) => (
  <div aria-hidden className="pointer-events-none select-none opacity-70">
    {children}
  </div>
);

export const AnswerPreview = ({
  type,
  value,
  onChange,
}: {
  type: QuestionType;
  value: string;
  onChange: (value: string) => void;
}) => {

  if (type === "RATING")
    return (
      <InertPreview>
        <RatingResponse value="" onChange={noop} />
      </InertPreview>
    );
  if (type === "SCALE")
    return (
      <InertPreview>
        <ScaleResponse value="" onChange={noop} />
      </InertPreview>
    );
  if (type === "YES_NO")
    return (
      <InertPreview>
        <YesNoResponse value="" onChange={noop} />
      </InertPreview>
    );

  const editable = PLACEHOLDER_TYPE.includes(type);

  // White field with a hairline border and soft shadow; blue on focus.
  return (
    <label
      className={cn(
        "group/field flex h-10 w-full max-w-xs items-stretch overflow-hidden rounded-lg border border-border/70 bg-background shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-colors",
        editable
          ? "hover:bg-slate-50/60 focus-within:border-blue-300 focus-within:bg-background focus-within:ring-3 focus-within:ring-blue-500/10 dark:hover:bg-white/[0.03]"
          : "pointer-events-none",
      )}
    >
      {editable ? (
        <input
          value={value}
          maxLength={200}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Type a placeholder"
          aria-label="Placeholder"
          className="min-w-0 flex-1 bg-transparent px-3 text-sm font-normal outline-none placeholder:text-muted-foreground/60"
        />
      ) : (
        <span className="flex flex-1 items-center px-3 text-sm text-muted-foreground/60">
          {type === "TIME" ? "--:--" : "dd/mm/yyyy"}
        </span>
      )}
    </label>
  );
};
