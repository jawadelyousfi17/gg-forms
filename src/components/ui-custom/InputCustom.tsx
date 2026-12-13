import React from "react";
import { Input } from "../ui/input";

type InputCustomProps = {
  iconUsed?: React.ReactNode;
} & React.ComponentProps<"input">;

export const InputCustom = ({ iconUsed, ...props }: InputCustomProps) => {
  return (
    <div className="relative flex items-center w-full max-w-sm">
      {iconUsed}
      <Input {...props} />
    </div>
  );
};

export default InputCustom;
