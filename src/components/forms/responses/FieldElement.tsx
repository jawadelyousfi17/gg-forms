import type { QuestionWithOptions } from "@/types/forms.types";
import CheckboxResponse from "./CheckboxResponse";
import { RadioResponse } from "./RadioResponse";
import { SelectResponse } from "./SelectResponse";
import { InputField } from "./InputField";
import { RatingResponse } from "./RatingResponse";
import { ScaleResponse } from "./ScaleResponse";
import { YesNoResponse } from "./YesNoResponse";

export const FieldElement = ({
  question,
  value,
  onChange,
}: {
  question: Pick<QuestionWithOptions, "type" | "options" | "placeholder">;
  value: string | string[] | undefined;
  onChange: (value: string | string[]) => void;
}) => {
  if (question.type == "CHECKBOX")
    return (
      <CheckboxResponse
        options={question.options}
        value={(value as string[]) ?? []}
        onChange={onChange}
      />
    );

  if (question.type == "RADIO")
    return (
      <RadioResponse
        options={question.options}
        value={(value as string) ?? ""}
        onChange={onChange}
      />
    );

  if (question.type == "SELECT")
    return (
      <SelectResponse
        options={question.options}
        value={(value as string) ?? ""}
        onChange={onChange}
      />
    );

  if (question.type == "RATING")
    return (
      <RatingResponse value={(value as string) ?? ""} onChange={onChange} />
    );

  if (question.type == "SCALE")
    return (
      <ScaleResponse value={(value as string) ?? ""} onChange={onChange} />
    );

  if (question.type == "YES_NO")
    return (
      <YesNoResponse value={(value as string) ?? ""} onChange={onChange} />
    );

  return (
    <InputField
      question={question}
      value={(value as string) ?? ""}
      onChange={onChange}
    />
  );
};
