"use client";

import { FormStatus } from "@/generated/prisma/enums";
import { createContext, ReactNode, useContext, useState } from "react";

type EditorActions = {
  page: "editor";
  onSave: () => void;
  onPublish: () => void | Promise<void>;
  onUnpublish: () => void;
  /** Stop taking responses (status CLOSED). */
  onClose: () => void | Promise<void>;
  saving: boolean;
  publishing: boolean;
  formId: string;
  status: FormStatus;
  isDirty: boolean;
  /** When the form was last saved in this session (by anyone editing it). */
  savedAt: number | null;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
};

type FormsListActions = {
  page: "list";
  onCreate: () => void;
  creating: boolean;
  orgId: string;
  canCreate: boolean;
};

type FormActions = EditorActions | FormsListActions;

const FormContext = createContext<{
  actions: FormActions | null;
  setActions: (actions: FormActions | null) => void;
} | null>(null);

export function FormProvider({ children }: { children: ReactNode }) {
  const [actions, setActions] = useState<FormActions | null>(null);

  return (
    <FormContext.Provider value={{ actions, setActions }}>
      {children}
    </FormContext.Provider>
  );
}

export function useForm() {
  const ctx = useContext(FormContext);
  if (!ctx) throw new Error("");
  return ctx;
}
