"use client";

import { useRef, useState } from "react";
import { Command } from "cmdk";
import { Check, CornerDownLeft, Search } from "@/components/icons";
import { cn } from "cn";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { QuestionType } from "@/generated/prisma/enums";
import { CHOICE_TYPE, isLayout } from "@/types/forms.types";
import { FIELD_GROUPS, type FieldGroup, TYPE_INFO } from "../field-types";
import { FieldElement } from "../responses/FieldElement";

// Kept so existing imports of TYPE_INFO from this file keep working.
export { TYPE_INFO };

const SAMPLE: Record<
  QuestionType,
  { label: string; options?: string[]; placeholder?: string }
> = {
  TEXT: { label: "What's your full name?", placeholder: "Jane Doe" },
  TEXTAREA: {
    label: "Anything else you'd like to tell us?",
    placeholder: "Write your thoughts...",
  },
  NUMBER: { label: "How many people are in your team?", placeholder: "12" },
  EMAIL: { label: "What's your email?" },
  PHONE: { label: "Best number to reach you?" },
  URL: { label: "Link to your portfolio" },
  DATE: { label: "When would you like to start?" },
  TIME: { label: "Preferred time for a call?" },
  SELECT: {
    label: "Which country are you in?",
    options: ["Morocco", "France", "Canada", "Japan"],
  },
  RADIO: {
    label: "How did you hear about us?",
    options: ["A friend", "Social media", "Search engine"],
  },
  CHECKBOX: {
    label: "Which topics interest you?",
    options: ["Design", "Engineering", "Marketing"],
  },
  YES_NO: { label: "Would you attend again?" },
  RATING: { label: "How would you rate your experience?" },
  SCALE: { label: "How likely are you to recommend us to a friend?" },
  HEADING: { label: "" },
  PARAGRAPH: { label: "" },
  IMAGE: { label: "" },
  PAGE_BREAK: { label: "" },
};

/** What a layout block looks like to respondents. */
const LayoutPreview = ({ type }: { type: QuestionType }) => {
  if (type === "HEADING")
    return (
      <div className="flex flex-col gap-1">
        <span className="text-xl font-semibold tracking-tight">About you</span>
        <span className="text-muted-foreground">
          Questions below this heading form a section.
        </span>
      </div>
    );
  if (type === "PARAGRAPH")
    return (
      <p className="leading-relaxed text-muted-foreground">
        Thanks for joining! This survey takes about 3 minutes. Your answers
        stay private and help us plan the next event.
      </p>
    );
  if (type === "IMAGE")
    return (
      <figure className="flex flex-col gap-2">
        <div
          className="h-28 rounded-lg"
          style={{ background: "linear-gradient(135deg,#a78bfa,#60a5fa,#34d399)" }}
        />
        <figcaption className="text-xs text-muted-foreground">
          An optional caption under the image
        </figcaption>
      </figure>
    );
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>Page 1 of 2</span>
        <span className="h-1.5 w-32 overflow-hidden rounded-full bg-muted">
          <span className="block h-full w-1/2 rounded-full bg-primary" />
        </span>
      </div>
      <span className="text-base font-medium">What&apos;s your full name?</span>
      <span className="flex h-9 w-56 items-center rounded-md border px-3 text-muted-foreground">
        Jane Doe
      </span>
      <span className="flex h-9 w-fit items-center gap-2 rounded-md bg-primary px-4 font-medium text-primary-foreground">
        Next
      </span>
    </div>
  );
};

/** A live, interactive sample of the field as respondents will see it. */
/** Soft color per group, for the icon tiles. */
const GROUP_TONE: Record<FieldGroup, string> = {
  Text: "bg-sky-500/10 text-sky-600 dark:text-sky-300",
  Contact: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-300",
  Choice: "bg-violet-500/10 text-violet-600 dark:text-violet-300",
  Rating: "bg-amber-500/15 text-amber-600 dark:text-amber-300",
  "Date & time": "bg-rose-500/10 text-rose-600 dark:text-rose-300",
  Layout: "bg-foreground/[0.06] text-foreground/70",
};

const Kbd = ({ children }: { children: React.ReactNode }) => (
  <kbd className="flex h-5 min-w-5 items-center justify-center rounded border px-1 font-mono text-[10px]">
    {children}
  </kbd>
);

const FieldPreview = ({ type }: { type: QuestionType }) => {
  const [value, setValue] = useState<string | string[] | undefined>();
  if (isLayout(type)) return <LayoutPreview type={type} />;
  const sample = SAMPLE[type];
  const options = (sample.options ?? []).map((label, i) => ({
    id: `preview-${type}-${i}`,
    label,
    position: i,
    questionId: "preview",
    deletedAt: null,
    createdAt: new Date(0),
  }));

  return (
    <div className="flex flex-col gap-2">
      <span className="text-base font-medium">{sample.label}</span>
      <FieldElement
        question={{
          type,
          options,
          placeholder: sample.placeholder ?? null,
        }}
        value={value}
        onChange={setValue}
      />
    </div>
  );
};

export function QuestionTypeSelector({
  isOpen,
  setOpen,
  onSelect,
  currentType,
}: {
  isOpen: boolean;
  setOpen: (val: boolean) => void;
  onSelect: (type: QuestionType) => void;
  /** Set when changing an existing question's type instead of adding one. */
  currentType?: QuestionType | null;
}) {
  const picked = useRef<QuestionType | null>(null);
  const [search, setSearch] = useState("");
  const [active, setActive] = useState<string>(currentType ?? "TEXT");

  // Start fresh each time the picker opens.
  const [wasOpen, setWasOpen] = useState(isOpen);
  if (isOpen !== wasOpen) {
    setWasOpen(isOpen);
    if (isOpen) {
      setSearch("");
      setActive(currentType ?? "TEXT");
    }
  }

  const activeType = (
    active.toUpperCase() in TYPE_INFO ? active.toUpperCase() : "TEXT"
  ) as QuestionType;
  const info = TYPE_INFO[activeType];
  const ActiveIcon = info.icon;

  const choose = (type: QuestionType) => {
    picked.current = type;
    setOpen(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setOpen}>
      <DialogContent
        showCloseButton={false}
        className="gap-0 overflow-hidden bg-background p-0 shadow-[0_24px_64px_-12px_rgba(0,0,0,0.25),0_0_0_1px_rgba(0,0,0,0.06)] sm:max-w-[52rem] sm:rounded-2xl"
        onCloseAutoFocus={(e) => {
          if (!picked.current) return;
          e.preventDefault();
          onSelect(picked.current);
          picked.current = null;
        }}
      >
        <DialogTitle className="sr-only">
          {currentType ? "Change question type" : "Add a question"}
        </DialogTitle>
        <DialogDescription className="sr-only">
          Search and pick the type of answer you need.
        </DialogDescription>

        <Command
          value={active}
          onValueChange={setActive}
          loop
          className="flex flex-col bg-background"
        >
          <div className="flex items-center gap-3 border-b px-5">
            <Search className="size-[18px] shrink-0 text-muted-foreground" />
            <Command.Input
              autoFocus
              value={search}
              onValueChange={setSearch}
              placeholder={
                currentType
                  ? "Change this question to..."
                  : "What do you want to ask? Try rating, email, page..."
              }
              className="h-14 w-full bg-transparent text-[15px] outline-none placeholder:text-muted-foreground/70"
            />
            <kbd className="hidden h-6 items-center rounded-md border px-1.5 font-mono text-[10px] text-muted-foreground sm:flex">
              esc
            </kbd>
          </div>

          <div className="flex h-[min(480px,70vh)]">
            <Command.List className="no-scrollbar w-full overflow-y-auto p-2 sm:w-72 sm:shrink-0 sm:border-r">
              <Command.Empty className="flex flex-col items-center gap-1 px-3 py-10 text-center">
                <span className="font-medium">No matches</span>
                <span className="text-muted-foreground">
                  Nothing called &ldquo;{search}&rdquo;
                </span>
              </Command.Empty>

              {FIELD_GROUPS.map((group) => (
                <Command.Group
                  key={group}
                  heading={group}
                  className="mb-1.5 [&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:pt-2.5 [&_[cmdk-group-heading]]:pb-1.5 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:tracking-wide [&_[cmdk-group-heading]]:text-muted-foreground/80 [&_[cmdk-group-heading]]:uppercase"
                >
                  {(Object.keys(TYPE_INFO) as QuestionType[])
                    .filter((t) => TYPE_INFO[t].group === group)
                    .map((type) => {
                      const { label, icon: Icon, keywords } = TYPE_INFO[type];
                      return (
                        <Command.Item
                          key={type}
                          value={type}
                          keywords={[label, ...keywords]}
                          onSelect={() => choose(type)}
                          className="group/item flex h-10 cursor-pointer items-center gap-3 rounded-lg px-2.5 text-foreground/80 transition-colors data-[selected=true]:bg-foreground/[0.05] data-[selected=true]:text-foreground"
                        >
                          <span
                            className={cn(
                              "flex size-7 shrink-0 items-center justify-center rounded-lg",
                              GROUP_TONE[group],
                            )}
                          >
                            <Icon className="size-4" />
                          </span>
                          <span className="flex-1 truncate font-medium">
                            {label}
                          </span>
                          {currentType === type ? (
                            <Check className="size-4 text-foreground" />
                          ) : (
                            <CornerDownLeft className="size-3.5 text-muted-foreground opacity-0 group-data-[selected=true]/item:opacity-100" />
                          )}
                        </Command.Item>
                      );
                    })}
                </Command.Group>
              ))}
            </Command.List>

            <div className="no-scrollbar hidden flex-1 flex-col overflow-y-auto bg-background sm:flex">
              <div className="flex items-center gap-3.5 px-7 pt-7 pb-5">
                <span
                  className={cn(
                    "flex size-11 shrink-0 items-center justify-center rounded-xl",
                    GROUP_TONE[info.group],
                  )}
                >
                  <ActiveIcon className="size-[22px]" />
                </span>
                <div className="flex min-w-0 flex-col gap-0.5">
                  <span className="text-lg font-semibold tracking-tight">
                    {info.label}
                  </span>
                  <span className="text-muted-foreground">
                    {info.description}
                  </span>
                </div>
              </div>

              <div className="flex flex-1 flex-col px-7">
                <div
                  key={activeType}
                  className={cn(
                    "rounded-2xl border bg-background p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04)] animate-in fade-in-0 duration-200",
                    CHOICE_TYPE.includes(activeType) && "pb-7",
                  )}
                >
                  <FieldPreview type={activeType} />
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 px-7 py-5">
                <span className="flex items-center gap-3 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Kbd>↑</Kbd>
                    <Kbd>↓</Kbd> move
                  </span>
                  <span className="flex items-center gap-1">
                    <Kbd>/</Kbd> open anywhere
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => choose(activeType)}
                  className="flex h-9 items-center gap-2 rounded-lg bg-foreground px-3.5 text-sm font-medium text-background transition-opacity hover:opacity-90"
                >
                  {currentType ? "Use this type" : "Add field"}
                  <CornerDownLeft className="size-3.5 opacity-70" />
                </button>
              </div>
            </div>
          </div>
        </Command>
      </DialogContent>
    </Dialog>
  );
}

export default QuestionTypeSelector;
