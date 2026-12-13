import { QuestionOption } from "@/generated/prisma/client";
import { fieldFrameClass } from "./choiceStyles";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const SelectResponse = ({
  options,
  value,
  onChange,
}: {
  options: QuestionOption[];
  value: string;
  onChange: (v: string) => void;
}) => {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger
        className={`w-full max-w-xs font-medium data-[size=default]:h-10 focus-visible:border-blue-300 focus-visible:ring-3 focus-visible:ring-blue-500/10 data-[state=open]:border-blue-300 ${fieldFrameClass}`}
      >
        <SelectValue placeholder="Choose an option" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          {options.map((option) => (
            <SelectItem key={option.id} value={option.label}>
              {option.label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
};
