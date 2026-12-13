import { cn } from "cn";
import { useEffect, useRef } from "react";

export const EditableText = ({
  value,
  onChange,
  className,
}: {
  value: string;
  onChange: (val: string) => void;
  className?: string;
}) => {
  const fieldClasses = cn(
    "w-full resize-none rounded-md bg-transparent py-1 pr-8  outline-none transition-colors",
    "field-sizing-content",
    "placeholder:text-muted-foreground/30",
    className,
  );

  return (
    <div className="">
      <input
        value={value}
        placeholder={"Form title"}
        maxLength={100}
        autoFocus
        className={fieldClasses}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === "Escape") e.currentTarget.blur();
        }}
      />
    </div>
  );
};

export const EditableTextField = ({
  value,
  onChange,
  className,
  questionId,
  newQuestion,
  onSlash,
}: {
  newQuestion: string | null;
  /** Called when "/" is typed into an empty title (opens the type picker). */
  onSlash?: () => void;
  value: string;
  onChange: (questionId: string, value: string) => void;
  className?: string;
  questionId: string;
}) => {
  const fieldClasses = cn(
    "w-fit max-w-96 resize-none rounded-md bg-transparent py-1 text-[17px] font-medium tracking-tight outline-none transition-colors h-11",
    "field-sizing-content",
    "placeholder:text-muted-foreground/30",
    className,
  );

  const inputRef = useRef<HTMLInputElement | null>(null);
  const isNew = newQuestion === questionId;

  useEffect(() => {
    if (!isNew) return;
    inputRef.current?.focus();
    inputRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [isNew]);

  return (
    <div className="">
      <input
        ref={inputRef}
        autoFocus={isNew}
        value={value}
        placeholder={onSlash ? "Question, or / to change type" : "Type your question..."}
        maxLength={200}
        className={fieldClasses}
        onChange={(e) => onChange(questionId, e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "/" && value === "" && onSlash) {
            e.preventDefault();
            onSlash();
            return;
          }
          if (e.key === "Enter" || e.key === "Escape") e.currentTarget.blur();
        }}
      />
    </div>
  );
};
