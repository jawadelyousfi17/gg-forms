import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { QuestionOption } from "@/generated/prisma/client";
import { choiceControlClass, choiceMarkClass, choiceRowClass } from "./choiceStyles";

export const RadioResponse = ({
  options,
  value,
  onChange,
}: {
  options: QuestionOption[];
  value: string;
  onChange: (v: string) => void;
}) => {
  return (
    <RadioGroup
      value={value}
      onValueChange={onChange}
      className="flex w-full flex-col gap-2"
    >
      {options.map((option) => (
        <label key={option.id} htmlFor={option.id} className={choiceRowClass}>
          <span className={choiceMarkClass}>
            <RadioGroupItem
              value={option.label}
              id={option.id}
              className={choiceControlClass}
            />
          </span>
          <span className="flex min-w-0 items-center px-3.5 leading-snug">
            {option.label}
          </span>
        </label>
      ))}
    </RadioGroup>
  );
};
