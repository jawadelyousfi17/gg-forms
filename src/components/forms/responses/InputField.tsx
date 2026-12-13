import type { QuestionWithOptions } from "@/types/forms.types";
import { QuestionType } from "@/generated/prisma/enums";
import { fieldFrameClass } from "./choiceStyles";
import { cn } from "cn";

const INPUT_TYPE: Partial<Record<QuestionType, string>> = {
  TEXT: "text",
  EMAIL: "email",
  NUMBER: "number",
  DATE: "date",
  PHONE: "tel",
  URL: "url",
  TIME: "time",
};

const DEFAULT_PLACEHOLDER: Partial<Record<QuestionType, string>> = {
  EMAIL: "name@example.com",
  PHONE: "+1 555 123 4567",
  URL: "https://",
};

/**
 * Text-like answers in the builder's segmented style: an icon segment, a
 * divider, then the input. Long answers get a plain framed textarea.
 */
export const InputField = ({
  question,
  value,
  onChange,
}: {
  question: Pick<QuestionWithOptions, "type" | "placeholder">;
  value: string;
  onChange: (v: string) => void;
}) => {
  if (question.type == "TEXTAREA")
    return (
      <textarea
        value={value}
        maxLength={5000}
        rows={4}
        onChange={(e) => onChange(e.target.value)}
        placeholder={question.placeholder ?? "Your answer..."}
        className={cn(
          "min-h-28 w-full max-w-lg resize-y px-3.5 py-2.5 text-sm outline-none placeholder:text-muted-foreground/70",
          fieldFrameClass,
        )}
      />
    );

  return (
    <label
      className={cn(
        "group/field flex h-10 w-full max-w-xs items-stretch overflow-hidden",
        fieldFrameClass,
      )}
    >
      <input
        type={INPUT_TYPE[question.type]}
        value={value}
        maxLength={1000}
        onChange={(e) => onChange(e.target.value)}
        placeholder={
          question.placeholder ??
          DEFAULT_PLACEHOLDER[question.type] ??
          "Your answer..."
        }
        className="min-w-0 flex-1 bg-transparent px-3 text-sm outline-none placeholder:text-muted-foreground/70"
      />
    </label>
  );
};
