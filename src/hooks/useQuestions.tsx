import { QuestionType } from "@/generated/prisma/enums";
import { CHOICE_TYPE } from "@/types/forms.types";
import { useCallback, useState } from "react";
import { EditableQuestion } from "@/schemas/form.schema";
import type { Logic } from "@/lib/logic";

export const useQuestions = (initial: EditableQuestion[]) => {
  const [questions, setQuestions] = useState<EditableQuestion[]>(initial);

  const [option, setOption] = useState<string | null>(null);

  // Every update is functional: collaborators' edits can land between renders
  // and must not be overwritten by a stale copy of the list.
  const update = useCallback(
    (id: string, fn: (q: EditableQuestion) => EditableQuestion) =>
      setQuestions((prev) => prev.map((q) => (q.id === id ? fn(q) : q))),
    [],
  );

  const deleteQuestion = (id: string) => {
    setQuestions((prev) => prev.filter((q) => q.id != id));
  };

  const moveQuestion = (from: number, to: number) => {
    setQuestions((prev) => {
      if (from === to || to < 0 || to >= prev.length) return prev;
      const copy = [...prev];
      const [moved] = copy.splice(from, 1);
      copy.splice(to, 0, moved);
      return copy;
    });
  };

  const insertOptions = (id: string, at: number, values: string[]) => {
    update(id, (q) => ({
      ...q,
      options: [...q.options.slice(0, at), ...values, ...q.options.slice(at)],
    }));
  };

  const editOption = (id: string, val: string, index: number) => {
    update(id, (q) => ({
      ...q,
      options: q.options.map((o, i) => (i === index ? val : o)),
    }));
  };

  const handleDeleteOption = (id: string, index: number) => {
    update(id, (q) => ({
      ...q,
      options: q.options.filter((_, i) => i != index),
    }));
  };

  const setQuestionType = (id: string, value: QuestionType) => {
    update(id, (q) => ({
      ...q,
      type: value,
      options:
        CHOICE_TYPE.includes(value) && q.options.length == 0
          ? [""]
          : q.options,
    }));
  };

  const editQuestionLabel = (id: string, value: string) => {
    update(id, (q) => ({ ...q, label: value }));
  };

  const setQuestionPlaceholder = (id: string, value: string) => {
    update(id, (q) => ({ ...q, placeholder: value }));
  };

  const setQuestionRequired = (id: string, value: boolean) => {
    update(id, (q) => ({ ...q, required: value }));
  };

  const setQuestionLogic = (id: string, logic: Logic | null) => {
    update(id, (q) => ({ ...q, logic }));
  };

  return {
    questions,
    setQuestionLogic,
    setQuestions,
    setQuestionRequired,
    setQuestionPlaceholder,
    editQuestionLabel,
    setQuestionType,
    handleDeleteOption,
    insertOptions,
    deleteQuestion,
    moveQuestion,
    editOption,
    option,
    setOption,
  };
};
