export { cn } from "cn";
import { QuestionType } from "@/generated/prisma/enums";
import { CHOICE_TYPE, LAYOUT_TYPE } from "@/types/forms.types";
import { z } from "zod";
import { EditableQuestion } from "@/schemas/form.schema";
import { Answer } from "@/generated/prisma/client";
import {
  RATING_MAX,
  SCALE_MAX,
  SCALE_MIN,
  YES_NO_VALUES,
} from "@/components/forms/field-types";
import { ASSET_PATH } from "@/components/forms/form-look";

export function initials(name: string) {
  if (!name) return "";
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

export const isEmpty = (value: string | string[] | undefined) =>
  value == undefined ||
  (Array.isArray(value) ? value.length == 0 : value.trim().length == 0);

export const isValidEmail = (value: string) =>
  z.email().safeParse(value.trim()).success;

export const validateQuestion = (questions: EditableQuestion[]) => {
  const hasEmptyElement = (arr: string[]) => {
    for (const a of arr) {
      if (a.trim().length == 0) return true;
    }
    return false;
  };

  const hasLongOptions = (arr: string[]) => {
    for (const a of arr) {
      if (a.trim().length > 100) return true;
    }
    return false;
  };

  const result: Record<string, string> = {};
  for (const question of questions) {
    const label = question.label.trim();

    if (question.type === "PARAGRAPH") {
      if (question.placeholder.trim().length === 0)
        result[question.id] = "Write some text or remove this block";
      continue;
    }
    if (question.type === "IMAGE") {
      if (!question.placeholder.startsWith(ASSET_PATH))
        result[question.id] = "Upload an image or remove this block";
      continue;
    }
    if (question.type === "PAGE_BREAK") continue;

    if (label.length === 0 && question.type === "HEADING") {
      result[question.id] = "Write a heading or remove this block";
      continue;
    }
    if (label.length === 0) {
      result[question.id] = "Question title is required";
      continue;
    }
    if (label.length > 200) {
      result[question.id] = "Question title is too long (max 200 characters)";
      continue;
    }

    if (!CHOICE_TYPE.includes(question.type)) continue;

    if (question.options.length === 0) {
      result[question.id] = "Add at least one option";
      continue;
    }
    if (question.options.length > 50) {
      result[question.id] = "Too many options (max 50)";
      continue;
    }
    if (hasEmptyElement(question.options)) {
      result[question.id] = "Options can't be empty";
      continue;
    }
    if (hasLongOptions(question.options)) {
      result[question.id] = "An option is too long (max 100 characters)";
      continue;
    }
  }
  return result;
};

const PHONE_RE = /^\+?[0-9\s\-().]{6,20}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/;

const isIntegerIn = (value: string, min: number, max: number) => {
  const n = Number(value);
  return value.trim() !== "" && Number.isInteger(n) && n >= min && n <= max;
};

export const isValidUrl = (value: string) => {
  try {
    const url = new URL(value.trim());
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
};

/**
 * Format check for a single, non-empty answer. Shared by the public form
 * (instant feedback) and the server action (authoritative check).
 * Returns an error message, or null when the answer is valid.
 */
export const validateAnswer = (
  type: QuestionType,
  value: string | string[],
): string | null => {
  if (Array.isArray(value)) return null;
  switch (type) {
    case "EMAIL":
      return isValidEmail(value) ? null : "Invalid email";
    case "NUMBER":
      return isNaN(Number(value)) ? "Invalid number" : null;
    case "DATE":
      return isNaN(Date.parse(value)) ? "Invalid date" : null;
    case "PHONE":
      return PHONE_RE.test(value.trim()) ? null : "Invalid phone number";
    case "URL":
      return isValidUrl(value) ? null : "Invalid link (start with https://)";
    case "TIME":
      return TIME_RE.test(value) ? null : "Invalid time";
    case "RATING":
      return isIntegerIn(value, 1, RATING_MAX) ? null : "Invalid rating";
    case "SCALE":
      return isIntegerIn(value, SCALE_MIN, SCALE_MAX) ? null : "Invalid value";
    case "YES_NO":
      return (YES_NO_VALUES as readonly string[]).includes(value)
        ? null
        : "Pick yes or no";
    default:
      return null;
  }
};

export const createQuestion = (type?: QuestionType): EditableQuestion => {
  const layout = LAYOUT_TYPE.includes(type as QuestionType);
  return {
    id: `quest-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    label: "",
    type: type ?? "TEXT",
    required: !layout,
    logic: null,
    options: CHOICE_TYPE.includes(type as QuestionType) ? [""] : [],
    placeholder: "",
  };
};

export const shortAge = (days: number) =>
  days < 7
    ? `${days}d`
    : days < 30
      ? `${Math.floor(days / 7)}w`
      : `${Math.floor(days / 30)}mo`;

export const capitalizeFirstChar = (str: string) =>
  str.charAt(0).toUpperCase() + str.slice(1);

export const secondsSince = (date: Date) =>
  Math.floor((Date.now() - new Date(date).getTime()) / 1000);

export const timeAgo = (date: Date) => {
  const s = secondsSince(date);
  if (s < 60) return `${s}s`;
  if (s < 3600) return `${Math.floor(s / 60)}m`;
  if (s < 86400) return `${Math.floor(s / 3600)}h`;
  return shortAge(Math.floor(s / 86400));
};

interface DownloadOptions {
  data: BlobPart;
  fileName: string;
  mimeType: string;
}

export const downloadFile = ({
  data,
  fileName,
  mimeType,
}: DownloadOptions): void => {
  const blob = new Blob([data], { type: mimeType });
  const url = window.URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;

  document.body.appendChild(link);
  link.click();

  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
};

export const showAnswer = (answer?: Answer) => {
  if (!answer) return "—";
  if (answer.valueJson) return (answer.valueJson as string[]).join(", ");
  if (answer.valueNumber !== null) return answer.valueNumber;
  return answer.value || "—";
};

