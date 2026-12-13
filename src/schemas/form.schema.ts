import { z } from "zod";

import { QuestionType } from "@/generated/prisma/enums";
import { MAX_QUESTIONS } from "@/types/forms.types";
import { LogicSchema } from "@/lib/logic";

export const QuestionSchema = z.object({
  id: z.string(),
  // Required for questions and headings (checked in validateQuestion);
  // optional for images and page breaks.
  label: z
    .string()
    .trim()
    .max(200, "Question title is too long (max 200 characters)"),
  type: z.enum(QuestionType),
  required: z.boolean(),
  // Also holds a text block's paragraph, hence the larger limit.
  placeholder: z
    .string()
    .max(2000, "Text is too long (max 2000 characters)"),
  options: z
    .array(
      z.string().trim().max(100, "An option is too long (max 100 characters)"),
    )
    .max(50, "Too many options (max 50)"),
  // Show/hide rule; conditions point at earlier questions.
  logic: LogicSchema.nullable(),
});

export const saveFormSchema = z.object({
  formId: z.string().min(1),
  data: z.object({
    title: z
      .string()
      .trim()
      .max(100, "Form title is too long (max 100 characters)"),
    questions: z
      .array(QuestionSchema)
      .max(MAX_QUESTIONS, `Too many questions (max ${MAX_QUESTIONS})`),
  }),
});

export const submissionSchema = z.object({
  answers: z
    .record(
      z.string().max(100),
      z.union([z.string().max(5000), z.array(z.string().max(100)).max(50)]),
    )
    .refine((a) => Object.keys(a).length <= 120, "Too many answers"),
});

export const QuestionsArraySchema = z.object({
  title: z.string(),
  // Rules point at question ids, which an imported file does not carry.
  questions: z.array(QuestionSchema.omit({ id: true, logic: true })),
});

export type EditableQuestion = z.infer<typeof QuestionSchema>;
