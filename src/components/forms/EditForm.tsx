"use client";

import type { FormWithQuestions } from "@/types/forms.types";
import type { QuestionType } from "@/generated/prisma/enums";
import type { CollabState } from "@/lib/collab";

import { Plus } from "@/components/icons";
import { Button } from "../ui/button";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { isDarkBackground, parseStyle, styleVars } from "@/lib/formStyle";
import { fontClass } from "@/lib/formFonts";
import {
  STYLE_EVENT,
  type StyleEventDetail,
} from "@/components/forms/style/StylePanel";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
  type Modifier,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { toast } from "react-hot-toast";

import { cn } from "@/lib/utils";
import { EditableText } from "./edit-form/EditableText";
import { QuestionCard } from "./edit-form/QuestionCard";
import QuestionTypeSelector from "./edit-form/QuestionTypeSelector";
import { CollabPresence } from "./edit-form/CollabPresence";
import { useQuestions } from "@/hooks/useQuestions";
import { useFormActions } from "@/hooks/useFormActions";
import { useEditHistory } from "@/hooks/useEditHistory";
import { useCollab } from "@/hooks/useCollab";
import { parseLogic } from "@/lib/logic";
import { isLayout } from "@/types/forms.types";
import { updateFormLook } from "@/server/actions/form.actions";
import { FormLookEditor, type Look } from "./edit-form/FormLook";

const verticalOnly: Modifier = ({ transform }) => ({ ...transform, x: 0 });

const isTypingTarget = (el: EventTarget | null) =>
  el instanceof HTMLElement &&
  (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName));

const EditForm = ({ form }: { form: FormWithQuestions }) => {
  const [title, setTitle] = useState(form.title);
  /** Question whose type is being changed; null when adding a question. */
  const [typeTarget, setTypeTarget] = useState<string | null>(null);
  // Block the next picked type is inserted after (the "+" beside a block).
  const [insertAfter, setInsertAfter] = useState<string | null>(null);

  const questionActions = useQuestions(
    form.questions.map((q) => ({
      label: q.label,
      required: q.required,
      id: q.id,
      options: q.options.map((o) => o.label),
      type: q.type,
      placeholder: q.placeholder ?? "",
      logic: parseLogic(q.logic),
    })),
  );
  const { questions, setQuestions, setOption } = questionActions;

  const markSavedRef = useRef<(state: CollabState) => void>(() => {});
  const onRemoteSaved = useCallback((state: CollabState, by: string) => {
    markSavedRef.current(state);
    toast.success(`${by} saved the form`);
  }, []);

  const [look, setLook] = useState<Look>({
    cover: form.cover,
    icon: form.icon,
  });

  const collab = useCollab({
    formId: form.id,
    title,
    setTitle,
    questions,
    setQuestions,
    onRemoteSaved,
    onRemoteLook: setLook,
  });

  /** Cover and icon save immediately, then show for everyone else. */
  const changeLook = async (next: Look) => {
    const previous = look;
    setLook(next);
    const res = await updateFormLook(form.id, next);
    if (!res.ok) {
      setLook(previous);
      toast.error(res.error ?? "Could not update the form");
      return;
    }
    collab.sendLook(next);
  };
  const { renameIds, announceSaved, setFocus } = collab;
  const sync = useMemo(
    () => ({ renameIds, announceSaved }),
    [renameIds, announceSaved],
  );

  const history = useEditHistory({ title, questions, setTitle, setQuestions });

  // The form's style (font, accent, corners, background), shown on the
  // editor too. The Style panel sends changes before they are saved.
  const rootRef = useRef<HTMLDivElement>(null);
  const [liveStyle, setLiveStyle] = useState(() => parseStyle(form.style));
  useEffect(() => {
    const onStyle = (e: Event) => {
      const { formId, style } = (e as CustomEvent<StyleEventDetail>).detail;
      if (formId === form.id) setLiveStyle(style);
    };
    window.addEventListener(STYLE_EVENT, onStyle);
    return () => window.removeEventListener(STYLE_EVENT, onStyle);
  }, [form.id]);
  const { backgroundColor, ...editorStyle } = styleVars(liveStyle);
  // The background fills the whole scrolling page, not just this column.
  useEffect(() => {
    const main = rootRef.current?.closest("main");
    if (!main) return;
    main.style.backgroundColor = String(backgroundColor ?? "");
    return () => {
      main.style.backgroundColor = "";
    };
  }, [backgroundColor]);
  const { undo, redo } = history;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey) || isTypingTarget(document.activeElement)) return;
      const key = e.key.toLowerCase();
      if (key === "z" && !e.shiftKey) undo();
      else if ((key === "z" && e.shiftKey) || key === "y") redo();
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [undo, redo]);

  const {
    saving,
    publishing,
    errors,
    setErrors,
    handleSelect,
    openQuestionSelector,
    setOpenQuestionSelector,
    questionId,
    markSaved,
  } = useFormActions({
    form: form,
    title,
    setQuestions,
    setOption,
    questions,
    sync,
    history,
  });
  useLayoutEffect(() => {
    markSavedRef.current = markSaved;
  }, [markSaved]);

  const openPicker = useCallback(
    (target: string | null, after: string | null = null) => {
      setTypeTarget(target);
      setInsertAfter(after);
      // Let a closing dropdown menu release focus before the dialog opens.
      setTimeout(() => setOpenQuestionSelector(true), 0);
    },
    [setOpenQuestionSelector],
  );

  const onPick = (type: QuestionType) => {
    if (typeTarget) {
      questionActions.setQuestionType(typeTarget, type);
      document
        .querySelector<HTMLInputElement>(
          `[data-question-id="${typeTarget}"] input`,
        )
        ?.focus();
    } else handleSelect(type, insertAfter);
    setTypeTarget(null);
    setInsertAfter(null);
  };

  // "/" anywhere outside a text field opens the field picker.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      if (isTypingTarget(e.target) || document.querySelector("[role=dialog]"))
        return;
      e.preventDefault();
      openPicker(null);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [openPicker]);

  // Tell collaborators which question we are working on.
  useEffect(() => {
    const onFocus = (e: FocusEvent) => {
      const el = e.target as HTMLElement | null;
      const card = el?.closest<HTMLElement>("[data-question-id]");
      if (card) setFocus(card.dataset.questionId ?? null);
      else if (el?.closest("[data-form-title]")) setFocus("title");
      else setFocus(null);
    };
    const onBlur = (e: FocusEvent) => {
      if (!e.relatedTarget) setFocus(null);
    };
    document.addEventListener("focusin", onFocus);
    document.addEventListener("focusout", onBlur);
    return () => {
      document.removeEventListener("focusin", onFocus);
      document.removeEventListener("focusout", onBlur);
    };
  }, [setFocus]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    const from = questions.findIndex((q) => q.id === active.id);
    const to = questions.findIndex((q) => q.id === over.id);
    if (from !== -1 && to !== -1) questionActions.moveQuestion(from, to);
  };

  const titleEditors = collab.peers.filter((p) => p.focus === "title");

  // Page each block is on: a page break starts the next page.
  const pageOf: number[] = [];
  questions.reduce((page, q) => {
    const current = q.type === "PAGE_BREAK" ? page + 1 : page;
    pageOf.push(current);
    return current;
  }, 1);

  return (
    <div
      ref={rootRef}
      className={cn(
        "space-y-5 w-full mt-10 mb-20 transition-opacity",
        publishing && "pointer-events-none opacity-60",
        fontClass(liveStyle.font),
        // Dark background: the app's dark theme, so text turns light.
        isDarkBackground(liveStyle.background) && "dark text-foreground",
      )}
      style={editorStyle}
      aria-busy={saving || publishing}
    >
      <QuestionTypeSelector
        isOpen={openQuestionSelector}
        setOpen={(open) => {
          setOpenQuestionSelector(open);
          if (!open) setTimeout(() => setTypeTarget(null), 200);
        }}
        onSelect={onPick}
        currentType={
          typeTarget
            ? questions.find((q) => q.id === typeTarget)?.type
            : null
        }
      />

      <CollabPresence peers={collab.peers} status={collab.status} />

      <FormLookEditor formId={form.id} look={look} onChange={changeLook} />

      <div
        data-form-title
        className="relative flex flex-col gap-1 rounded-lg"
        style={
          titleEditors[0]
            ? { boxShadow: `0 0 0 2px ${titleEditors[0].color}` }
            : undefined
        }
      >
        <EditableText
          value={title}
          onChange={setTitle}
          className="text-2xl font-semibold tracking-tight"
        />
        {titleEditors[0] && (
          <span
            style={{ backgroundColor: titleEditors[0].color }}
            className="absolute -top-2.5 right-3 rounded-full px-2 py-0.5 text-[11px] font-medium text-white"
          >
            {titleEditors[0].name} is editing
          </span>
        )}
      </div>

      <DndContext
        id="form-questions"
        sensors={sensors}
        collisionDetection={closestCenter}
        modifiers={[verticalOnly]}
        onDragEnd={onDragEnd}
      >
        <SortableContext
          items={questions.map((q) => q.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="space-y-8">
            {questions.map((q, index) => (
              <QuestionCard
                key={q.id}
                order={index}
                question={q}
                actions={questionActions}
                newQuestion={questionId}
                error={errors[q.id]}
                editors={collab.peers.filter((p) => p.focus === q.id)}
                onChangeType={() => openPicker(q.id)}
                onInsertBelow={() => openPicker(null, q.id)}
                formId={form.id}
                pageNumber={pageOf[index]}
                earlier={questions
                  .slice(0, index)
                  .filter((e) => !isLayout(e.type))}
                removeError={(qId: string) =>
                  setErrors((prev) => {
                    if (!(qId in prev)) return prev;
                    const copy = { ...prev };
                    delete copy[qId];
                    return copy;
                  })
                }
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>

      <Button
        onClick={() => openPicker(null)}
        className="shadow h-10 shadow-foreground/5"
      >
        <Plus className="size-4" />
        {questions.length > 0 ? "Add question" : "Add your first question"}
        <kbd className="ml-1 rounded border border-primary-foreground/30 px-1 text-[10px] opacity-70">
          /
        </kbd>
      </Button>
    </div>
  );
};

export default EditForm;
