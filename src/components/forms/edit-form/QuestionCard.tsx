import { OptionsCard } from "./OptionCard";
import { Button } from "@/components/ui/button";
import {
  DragHandle,
  CircleAlert,
  Trash,
  Branch,
  Plus,
  Asterisk,
} from "@/components/icons";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { EditableTextField } from "./EditableText";
import { QuestionPreferences } from "./QuestionPreferences";
import { cn } from "cn";
import { useEffect, useRef, useState } from "react";
import { CHOICE_TYPE, isLayout } from "@/types/forms.types";
import { useQuestions } from "@/hooks/useQuestions";
import { EditableQuestion } from "@/schemas/form.schema";
import type { Peer } from "@/lib/collab";
import { AnswerPreview } from "./AnswerPreview";
import { BlockEditor } from "./BlockEditor";
import { describeLogic, LogicEditor } from "./LogicEditor";

export const iconClass =
  "absolute left-3 size-4 text-muted-foreground pointer-events-none";

export const QuestionCard = ({
  order,
  question,
  actions,
  newQuestion,
  error,
  removeError,
  editors,
  onChangeType,
  onInsertBelow,
  formId,
  pageNumber,
  earlier,
}: {
  order: number;
  question: EditableQuestion;
  actions: ReturnType<typeof useQuestions>;
  newQuestion: string | null;
  error: string | null;
  removeError: (qId: string) => void;
  /** Collaborators currently editing this question. */
  editors: Peer[];
  onChangeType: () => void;
  /** Open the field picker to add a block right below this one. */
  onInsertBelow: () => void;
  formId: string;
  /** Page this block is on (page breaks start page N). */
  pageNumber: number;
  /** Questions above this one, for logic conditions. */
  earlier: EditableQuestion[];
}) => {
  const [logicOpen, setLogicOpen] = useState(false);
  const layout = isLayout(question.type);
  const hasOptions = CHOICE_TYPE.includes(question.type);

  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: question.id });

  useEffect(() => {
    removeError(question.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [question]);

  const editor = editors[0];

  // The grip is both the drag handle and the menu button: a click that did
  // not move opens the menu, a drag reorders.
  const [menuOpen, setMenuOpen] = useState(false);
  const pressedAt = useRef<{ x: number; y: number } | null>(null);

  return (
    <div
      ref={setNodeRef}
      data-question-id={question.id}
      style={{
        transform: CSS.Translate.toString(transform),
        transition,
        ...(editor ? { ["--peer" as string]: editor.color } : {}),
      }}
      className={cn(
        "group relative rounded-xl pl-9 md:pl-0",
        isDragging &&
          "z-20 bg-background shadow-xl ring-1 ring-foreground/10 opacity-95",
      )}
    >
      {editor && (
        <div
          className="pointer-events-none absolute -inset-x-3 -inset-y-2 rounded-xl border-2 border-(--peer) transition-colors"
          aria-hidden
        >
          <span className="absolute -top-2.5 right-3 rounded-full bg-(--peer) px-2 py-0.5 text-[11px] font-medium text-white">
            {editor.name}
            {editors.length > 1 ? ` +${editors.length - 1}` : ""} is editing
          </span>
        </div>
      )}

      <div className="relative flex-1">
        <div className="absolute right-full top-1/2 -translate-y-1/2 flex items-center gap-0.5 pr-2">
          <Button
            className="px-1 hidden md:flex opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
            variant="ghost"
            aria-label="Delete question"
            onClick={() => actions.deleteQuestion(question.id)}
          >
            <Trash className="text-muted-foreground/70" />
          </Button>
          <Button
            className="px-1 hidden md:flex opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
            variant="ghost"
            aria-label="Add a block below"
            title="Add a block below"
            onClick={onInsertBelow}
          >
            <Plus className="size-4 text-muted-foreground/70" />
          </Button>
          <QuestionPreferences
            open={menuOpen}
            onOpenChange={setMenuOpen}
            setRequired={(v) => actions.setQuestionRequired(question.id, v)}
            onDelete={() => actions.deleteQuestion(question.id)}
            onChangeType={onChangeType}
            required={question.required}
            canRequire={!layout}
            onLogic={() => setLogicOpen(true)}
            hasLogic={!!question.logic}
            trigger={
              <Button
                ref={setActivatorNodeRef}
                {...attributes}
                aria-label={`Question ${order + 1}: click for options, drag to move`}
                title="Click for options, drag to move"
                variant="ghost"
                className={cn(
                  "px-1 touch-none transition-opacity md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100 md:data-[state=open]:opacity-100",
                  isDragging ? "cursor-grabbing md:opacity-100" : "cursor-grab",
                )}
                onPointerDown={(e) => {
                  pressedAt.current = { x: e.clientX, y: e.clientY };
                  listeners?.onPointerDown?.(e);
                  // Keep the menu's own pointer-down toggle from firing.
                  e.preventDefault();
                }}
                onClick={(e) => {
                  const start = pressedAt.current;
                  pressedAt.current = null;
                  const moved =
                    start &&
                    Math.hypot(e.clientX - start.x, e.clientY - start.y) > 4;
                  if (!moved) setMenuOpen((open) => !open);
                }}
                onKeyDown={(e) => {
                  // Space picks the question up to move it with the arrow
                  // keys; Enter (handled by the menu) opens the options.
                  if (e.key === " ") {
                    listeners?.onKeyDown?.(e);
                    e.preventDefault();
                  }
                }}
              >
                <DragHandle className="size-4 text-muted-foreground/70" />
              </Button>
            }
          />
        </div>

        {layout ? (
          <BlockEditor
            block={question}
            formId={formId}
            pageNumber={pageNumber}
            isNew={newQuestion === question.id}
            setLabel={(v) => actions.editQuestionLabel(question.id, v)}
            setContent={(v) => actions.setQuestionPlaceholder(question.id, v)}
          />
        ) : (
        <div className="mb-1.5 flex items-center gap-2">
          <EditableTextField
            value={question.label}
            onChange={actions.editQuestionLabel}
            questionId={question.id}
            newQuestion={newQuestion}
            onSlash={onChangeType}
            className={cn(error ? "placeholder:text-red-300" : "")}
          />
          {/* Required: a "*" at rest; on hover (or focus) a pill that
              switches it on and off in one click. */}
          <button
            type="button"
            role="switch"
            aria-checked={question.required}
            aria-label="Required"
            title={question.required ? "Make optional" : "Make required"}
            onClick={() =>
              actions.setQuestionRequired(question.id, !question.required)
            }
            className="group/req -ml-1 flex shrink-0 items-center outline-none"
          >
            <span
              className={cn(
                "translate-y-[3px] text-lg leading-none font-semibold text-blue-600 group-hover:hidden group-focus-visible/req:hidden",
                !question.required && "hidden",
              )}
            >
              *
            </span>
            <span
              className={cn(
                "ml-1.5 hidden h-6 items-center gap-0.5 rounded-full px-2 text-xs font-medium transition-colors group-hover:flex group-focus-visible/req:flex group-focus-visible/req:ring-3 group-focus-visible/req:ring-blue-500/20",
                question.required
                  ? "bg-blue-600 text-white hover:bg-blue-700"
                  : "bg-slate-100 text-muted-foreground hover:bg-slate-200/80 hover:text-foreground",
              )}
            >
              {question.required && (
                // An icon, not "*": the glyph sits high in most fonts.
                <Asterisk aria-hidden className="size-3 shrink-0" />
              )}
              <span className="leading-none">Required</span>
            </span>
          </button>
        </div>
        )}
      </div>

      {error && (
        <p
          role="alert"
          className="-mt-1 mb-1 flex w-fit items-center gap-1.5 rounded-lg bg-red-50 px-2.5 py-1 text-xs font-medium text-red-600 dark:bg-red-500/10 dark:text-red-400"
        >
          <CircleAlert className="size-3.5 shrink-0" />
          {error}
        </p>
      )}

      {question.logic && (
        <button
          type="button"
          onClick={() => setLogicOpen(true)}
          title="Edit logic"
          className="mt-1 mb-2 flex w-fit max-w-full items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700 transition-colors hover:bg-blue-100/70 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-300"
        >
          <Branch className="size-3.5 shrink-0" />
          <span className="truncate">
            {describeLogic(question.logic, earlier)}
          </span>
        </button>
      )}

      <LogicEditor
        open={logicOpen}
        onOpenChange={setLogicOpen}
        question={question}
        earlier={earlier}
        onSave={(logic) => actions.setQuestionLogic(question.id, logic)}
      />

      <div className="flex flex-col gap-2">
        {!hasOptions && !layout && (
          <div className="mb-1.5">
            <AnswerPreview
              type={question.type}
              value={question.placeholder}
              onChange={(value) =>
                actions.setQuestionPlaceholder(question.id, value)
              }
            />
          </div>
        )}

        {hasOptions ? (
          <OptionsCard
            options={question.options}
            type={question.type}
            onChange={(value, index) =>
              actions.editOption(question.id, value, index)
            }
            onDelete={(index) => actions.handleDeleteOption(question.id, index)}
            onInsert={(at, values) =>
              actions.insertOptions(question.id, at, values)
            }
          />
        ) : null}
      </div>
    </div>
  );
};
