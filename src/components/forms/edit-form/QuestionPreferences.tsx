"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Switch } from "@/components/ui/switch";
import { Asterisk, Branch, Shapes, Trash } from "@/components/icons";
import { ReactNode } from "react";

export function QuestionPreferences({
  trigger,
  open,
  onOpenChange,
  required = false,
  canRequire = true,
  setRequired,
  onDelete,
  onChangeType,
  onLogic,
  hasLogic = false,
}: {
  trigger: ReactNode;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  required: boolean;
  /** False for layout blocks, which are never answered. */
  canRequire?: boolean;
  setRequired: (value: boolean) => void;
  onDelete: () => void;
  onChangeType: () => void;
  onLogic: () => void;
  hasLogic?: boolean;
}) {
  return (
    <DropdownMenu open={open} onOpenChange={onOpenChange}>
      <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>

      <DropdownMenuContent className="w-52" side="left" align="start">
        <DropdownMenuGroup>
          {canRequire && (
          <DropdownMenuItem
            onSelect={(e) => {
              e.preventDefault();
              setRequired(!required);
            }}
          >
            <Asterisk className="size-4" />
            Required
            <Switch
              size="sm"
              checked={required}
              tabIndex={-1}
              className="pointer-events-none ml-auto"
            />
          </DropdownMenuItem>
          )}

          <DropdownMenuItem
            onClick={onChangeType}
          >
            <Shapes className="size-4" />
            Change type
          </DropdownMenuItem>
          <DropdownMenuItem onClick={onLogic}>
            <Branch className="size-4" />
            {hasLogic ? "Edit logic" : "Add logic"}
            {hasLogic && (
              <span className="ml-auto size-1.5 rounded-full bg-violet-500" />
            )}
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuItem
            onClick={onDelete}
            variant="destructive"
          >
            <Trash className="size-4" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
