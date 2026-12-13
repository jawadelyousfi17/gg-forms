import { QuestionOption } from "@/generated/prisma/client";
import { Checkbox } from "@/components/ui/checkbox";
import { choiceControlClass, choiceMarkClass, choiceRowClass } from "./choiceStyles";

export default function CheckboxResponse({
  options,
  value,
  onChange,
}: {
  options: QuestionOption[];
  value: string[];
  onChange: (v: string[]) => void;
}) {
  return (
    <div role="group" className="flex w-full flex-col gap-2">
      <span className="text-sm text-muted-foreground">
        Select all that apply
        {value.length > 0 && ` · ${value.length} selected`}
      </span>
      {options.map((option) => (
        <label key={option.id} htmlFor={option.id} className={choiceRowClass}>
          <span className={choiceMarkClass}>
          <Checkbox
            id={option.id}
            name={option.id}
            checked={value.includes(option.label)}
            onCheckedChange={(check) =>
              onChange(
                check
                  ? [...value, option.label]
                  : value.filter((v) => v != option.label),
              )
            }
            className={`${choiceControlClass} rounded-[5px]`}
          />
          </span>
          <span className="flex min-w-0 items-center px-3.5 leading-snug">
            {option.label}
          </span>
        </label>
      ))}
    </div>
  );
}
