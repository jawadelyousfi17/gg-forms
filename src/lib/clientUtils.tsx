import { TYPE_INFO } from "@/components/forms/edit-form/QuestionTypeSelector";
import { QuestionType } from "@/generated/prisma/enums";
import { JSX } from "react/jsx-runtime";

export const getIcon = (type: QuestionType): JSX.Element => {
  const Icon = TYPE_INFO[type].icon;
  return <Icon className="size-4 shrink-0 text-muted-foreground" />;
};
