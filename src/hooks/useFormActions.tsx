import type { FormWithQuestions } from "@/types/forms.types";
import { useForm } from "@/contexts/FormActionsContext";
import { FormStatus, QuestionType } from "@/generated/prisma/enums";
import { createQuestion, validateQuestion } from "@/lib/utils";
import { renameLogic } from "@/lib/logic";
import { saveForm, updateFormStatus } from "@/server/actions/form.actions";
import { EditableQuestion } from "@/schemas/form.schema";
import { MAX_QUESTIONS } from "@/types/forms.types";
import {
  type Dispatch,
  type SetStateAction,
  useCallback,
  useEffect,
  useState,
} from "react";
import type { CollabState } from "@/lib/collab";
import type { useEditHistory } from "./useEditHistory";

/** Serialize with a fixed key order, so equal content always compares equal. */
const snapshotOf = (title: string, questions: EditableQuestion[]) =>
  JSON.stringify({
    title,
    questions: questions.map((q) => [
      q.id,
      q.label,
      q.type,
      q.required,
      q.placeholder,
      q.options,
    ]),
  });

type EditHistory = ReturnType<typeof useEditHistory>;

type SaveSync = {
  renameIds: (map: Record<string, string>) => void;
  announceSaved: (state: CollabState) => void;
};
import { toast } from "react-hot-toast";

export const useFormActions = ({
  form,
  questions,
  title,
  setQuestions,
  setOption,
  sync,
  history,
}: {
  form: FormWithQuestions;
  questions: EditableQuestion[];
  title: string;
  setQuestions: Dispatch<SetStateAction<EditableQuestion[]>>;
  setOption: (id: string | null) => void;
  sync: SaveSync;
  history: EditHistory;
}) => {
  const { undo, redo, canUndo, canRedo, remap, skipNext } = history;
  const [openQuestionSelector, setOpenQuestionSelector] = useState(false);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [questionId, setQuestionId] = useState<string | null>(null);
  const [formStatus, setFormStatus] = useState<FormStatus>(form.status);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const [savedSnapshot, setSavedSnapshot] = useState(() =>
    snapshotOf(title, questions),
  );

  const { setActions } = useForm();

  const isDirty = snapshotOf(title, questions) !== savedSnapshot;

  /** Someone else saved: their state is now what the database holds. */
  const markSaved = useCallback((state: CollabState) => {
    setSavedSnapshot(snapshotOf(state.title, state.questions));
    setSavedAt(Date.now());
  }, []);

  useEffect(() => {
    if (!isDirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [isDirty]);

  useEffect(() => {
    const validQuestions = () => {
      const errors = validateQuestion(questions);
      setErrors(errors);
      if (Object.keys(errors).length != 0) {
        toast.error("Some questions need attention");
        return false;
      }
      return true;
    };

    const saveChanges = async () => {
      if (!validQuestions()) return false;

      const submitted = questions;
      const freshForm = await saveForm({
        formId: form.id,
        data: { title, questions },
      });
      if (!freshForm.ok) {
        toast.error(freshForm.error);
        return false;
      }

      // The server answers with the normalized questions and their real ids.
      const freshQuestions = freshForm.data.questions;

      // New questions got real ids from the database (positions match).
      const map: Record<string, string> = {};
      submitted.forEach((q, i) => {
        const fresh = freshQuestions[i];
        if (fresh && fresh.id !== q.id) map[q.id] = fresh.id;
      });
      const rename = (list: EditableQuestion[]) =>
        list.map((q) => ({
          ...q,
          id: map[q.id] ?? q.id,
          logic: renameLogic(q.logic, map),
        }));
      const savedVersion = snapshotOf(title, rename(submitted));

      sync.renameIds(map);
      remap(rename);
      skipNext();
      // Keep edits that arrived (from us or others) while saving; otherwise
      // take the database's normalized copy.
      setQuestions((prev) => {
        const renamed = rename(prev);
        return snapshotOf(title, renamed) === savedVersion
          ? freshQuestions
          : renamed;
      });
      setSavedSnapshot(snapshotOf(title, freshQuestions));
      sync.announceSaved({ title, questions: freshQuestions });
      setQuestionId(null);
      setOption(null);
      return true;
    };

    const handleSave = async () => {
      if (questions.length > MAX_QUESTIONS) {
        toast.error(`Too many questions (max ${MAX_QUESTIONS})`);
        return;
      }
      if (saving) return;
      setSaving(true);
      if (await saveChanges()) setSavedAt(Date.now());
      setSaving(false);
    };

    // Status changes show at once and roll back if the server refuses.
    const handleUnpublish = async () => {
      const previous = formStatus;
      setFormStatus("DRAFT");
      try {
        if (await updateFormStatus(form.id, "DRAFT")) return;
      } catch (error) {
        console.log(error);
      }
      setFormStatus(previous);
      toast.error("Could not unpublish the form");
    };

    // Live form -> closed (stops taking responses), shown at once.
    const handleClose = async () => {
      const previous = formStatus;
      setFormStatus("CLOSED");
      try {
        if (await updateFormStatus(form.id, "CLOSED")) return;
      } catch (error) {
        console.log(error);
      }
      setFormStatus(previous);
      toast.error("Could not close the form");
    };

    const handlePublish = async () => {
      if (questions.length === 0) {
        toast.error("Add at least one question");
        return;
      }
      // Unsaved edits must be saved (and valid) before going live.
      if (isDirty) {
        setPublishing(true);
        const saved = await saveChanges();
        setPublishing(false);
        if (!saved) return;
      }
      const previous = formStatus;
      setFormStatus("PUBLISHED");
      try {
        if (await updateFormStatus(form.id, "PUBLISHED")) return;
      } catch (error) {
        console.log(error);
      }
      setFormStatus(previous);
      toast.error("Could not publish the form");
    };

    setActions({
      page: "editor",
      saving,
      onSave: handleSave,
      onPublish: handlePublish,
      publishing,
      formId: form.id,
      status: formStatus,
      onUnpublish: handleUnpublish,
      onClose: handleClose,
      isDirty,
      savedAt,
      onUndo: undo,
      onRedo: redo,
      canUndo,
      canRedo,
    });
  }, [
    title,
    saving,
    questions,
    publishing,
    formStatus,
    isDirty,
    savedAt,
    form.id,
    setActions,
    setOption,
    setQuestions,
    sync,
    undo,
    redo,
    canUndo,
    canRedo,
    remap,
    skipNext,
  ]);

  useEffect(() => {
    return () => setActions(null);
  }, [setActions]);

  /** Add a block of `type` at the end, or right after `afterId`. */
  const handleSelect = (type: QuestionType, afterId?: string | null) => {
    const question = createQuestion(type);
    setQuestions((prev) => {
      const at = afterId ? prev.findIndex((q) => q.id === afterId) : -1;
      if (at < 0) return [...prev, question];
      return [...prev.slice(0, at + 1), question, ...prev.slice(at + 1)];
    });
    setQuestionId(question.id);
  };

  return {
    handleSelect,
    openQuestionSelector,
    setOpenQuestionSelector,
    questionId,
    errors,
    saving,
    publishing,
    setErrors,
    markSaved,
  };
};
