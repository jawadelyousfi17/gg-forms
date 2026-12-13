import type { Form, FormStatus, Prisma } from "@/generated/prisma/client";
import { QuestionType } from "@/generated/prisma/enums";
import type { getFormResponses } from "@/server/actions/form.actions";

export const QUESTION_TYPE = Object.values(QuestionType);
export const CHOICE_TYPE: QuestionType[] = ["SELECT", "RADIO", "CHECKBOX"];
/**
 * Layout blocks: content shown to respondents (or a page split), not
 * questions. They are never required, never answered, and are left out of
 * submissions and exports.
 * HEADING text is in `label`; PARAGRAPH text and the IMAGE url are in
 * `placeholder`; IMAGE caption and PAGE_BREAK page title are in `label`.
 */
export const LAYOUT_TYPE: QuestionType[] = [
  "HEADING",
  "PARAGRAPH",
  "IMAGE",
  "PAGE_BREAK",
];
export const isLayout = (type: QuestionType) => LAYOUT_TYPE.includes(type);

/** Types whose answers are stored in Answer.valueNumber. */
export const NUMERIC_TYPE: QuestionType[] = ["NUMBER", "RATING", "SCALE"];
/** Types that render as a free-text input with an editable placeholder. */
export const PLACEHOLDER_TYPE: QuestionType[] = [
  "TEXT",
  "TEXTAREA",
  "EMAIL",
  "NUMBER",
  "PHONE",
  "URL",
];

export const PAGE_SIZE = 10;

export const MAX_QUESTIONS = 100;

export type FormsStatusWithAll = FormStatus | "ALL";

export type FormItem = Pick<Form, "id" | "title" | "status"> & {
  responses: number;
  createdBy: string;
  createdAt: string;
  totalPages: number;
  totalForms: number;
};

export type FormWithQuestions = Prisma.FormGetPayload<{
  include: {
    questions: {
      include: { options: true };
    };
  };
}>;

export type QuestionWithOptions = Prisma.QuestionGetPayload<{
  include: {
    options: true;
  };
}>;

export type FormResponse = NonNullable<
  Awaited<ReturnType<typeof getFormResponses>>
>;
