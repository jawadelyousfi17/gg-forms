import { QuestionType } from "@/generated/prisma/enums";
import {
  AlignLeft,
  Calendar,
  CircleDot,
  Clock,
  Gauge,
  Heading,
  ImageIcon,
  PageBreak,
  Pilcrow,
  Hash,
  Link,
  ListChecks,
  LucideIcon,
  Mail,
  Phone,
  SquareChevronDown,
  Star,
  ThumbsUp,
  Type,
} from "@/components/icons";

export type FieldGroup =
  | "Text"
  | "Contact"
  | "Choice"
  | "Rating"
  | "Date & time"
  | "Layout";

export const FIELD_GROUPS: FieldGroup[] = [
  "Text",
  "Choice",
  "Rating",
  "Contact",
  "Date & time",
  "Layout",
];

export type FieldTypeInfo = {
  label: string;
  icon: LucideIcon;
  group: FieldGroup;
  description: string;
  keywords: string[];
};

export const TYPE_INFO: Record<QuestionType, FieldTypeInfo> = {
  TEXT: {
    label: "Short answer",
    icon: Type,
    group: "Text",
    description: "A single line of text, like a name or a title.",
    keywords: ["text", "input", "short", "line", "name"],
  },
  TEXTAREA: {
    label: "Long answer",
    icon: AlignLeft,
    group: "Text",
    description: "Several lines of text for comments or feedback.",
    keywords: ["paragraph", "textarea", "long", "comment", "feedback"],
  },
  NUMBER: {
    label: "Number",
    icon: Hash,
    group: "Text",
    description: "Only accepts numbers, like an age or a quantity.",
    keywords: ["number", "numeric", "amount", "quantity", "age"],
  },
  SELECT: {
    label: "Dropdown",
    icon: SquareChevronDown,
    group: "Choice",
    description: "Pick one option from a compact dropdown list.",
    keywords: ["dropdown", "select", "list", "menu"],
  },
  RADIO: {
    label: "Single choice",
    icon: CircleDot,
    group: "Choice",
    description: "Pick exactly one option, all visible at once.",
    keywords: ["radio", "single", "choice", "one", "option"],
  },
  CHECKBOX: {
    label: "Multiple choice",
    icon: ListChecks,
    group: "Choice",
    description: "Pick as many options as apply.",
    keywords: ["checkbox", "multiple", "choice", "many", "options"],
  },
  YES_NO: {
    label: "Yes / No",
    icon: ThumbsUp,
    group: "Choice",
    description: "A quick yes or no answer.",
    keywords: ["yes", "no", "boolean", "toggle", "agree", "consent"],
  },
  RATING: {
    label: "Star rating",
    icon: Star,
    group: "Rating",
    description: "Rate from 1 to 5 stars.",
    keywords: ["rating", "stars", "review", "score", "satisfaction"],
  },
  SCALE: {
    label: "Linear scale",
    icon: Gauge,
    group: "Rating",
    description: "Pick a value from 0 to 10, great for NPS surveys.",
    keywords: ["scale", "nps", "linear", "range", "score", "opinion"],
  },
  EMAIL: {
    label: "Email",
    icon: Mail,
    group: "Contact",
    description: "An email address, checked for a valid format.",
    keywords: ["email", "mail", "contact", "address"],
  },
  PHONE: {
    label: "Phone number",
    icon: Phone,
    group: "Contact",
    description: "A phone number, with or without country code.",
    keywords: ["phone", "telephone", "mobile", "contact", "number"],
  },
  URL: {
    label: "Website link",
    icon: Link,
    group: "Contact",
    description: "A web address, like a portfolio or a profile.",
    keywords: ["url", "link", "website", "web", "portfolio"],
  },
  DATE: {
    label: "Date",
    icon: Calendar,
    group: "Date & time",
    description: "A calendar date, like a birthday or a deadline.",
    keywords: ["date", "calendar", "day", "birthday", "deadline"],
  },
  TIME: {
    label: "Time",
    icon: Clock,
    group: "Date & time",
    description: "A time of day, like a preferred meeting slot.",
    keywords: ["time", "hour", "clock", "slot"],
  },
  HEADING: {
    label: "Heading",
    icon: Heading,
    group: "Layout",
    description: "A section title to group the questions below it.",
    keywords: ["heading", "title", "section", "h1", "header"],
  },
  PARAGRAPH: {
    label: "Text",
    icon: Pilcrow,
    group: "Layout",
    description: "A paragraph of instructions or context. Not a question.",
    keywords: ["text", "paragraph", "description", "instructions", "note"],
  },
  IMAGE: {
    label: "Image",
    icon: ImageIcon,
    group: "Layout",
    description: "Show a picture, with an optional caption.",
    keywords: ["image", "picture", "photo", "banner", "media"],
  },
  PAGE_BREAK: {
    label: "Page break",
    icon: PageBreak,
    group: "Layout",
    description: "Start a new page. Respondents move on with a Next button.",
    keywords: ["page", "break", "next", "step", "section", "split"],
  },
};

export const RATING_MAX = 5;
export const SCALE_MIN = 0;
export const SCALE_MAX = 10;
export const YES_NO_VALUES = ["Yes", "No"] as const;
