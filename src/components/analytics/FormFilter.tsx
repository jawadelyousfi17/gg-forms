"use client";

import { Check, ChevronDown } from "@/components/icons";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

type Form = {
  id: string;
  title: string;
};

type FormFilterProps = {
  forms: Form[];
  selectedFormId: string | null;
};

export default function FormFilter({
  forms,
  selectedFormId,
}: FormFilterProps) {
  const selectedForm = forms.find((form) => form.id === selectedFormId);
  const label = selectedForm?.title ?? "All forms";
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  function chooseForm(formId: string | null) {
    const params = new URLSearchParams(searchParams.toString());

    if (formId) {
      params.set("form", formId);
    } else {
      params.delete("form");
    }

    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname);
    setOpen(false);
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm">
          <span className="max-w-40 truncate">{label}</span>
          <ChevronDown className="size-3.5" strokeWidth={1.75} />
        </Button>
      </PopoverTrigger>

      <PopoverContent align="end" className="w-56 p-1">
        <div className="space-y-0.5">
          <button
            type="button"
            onClick={() => chooseForm(null)}
            className="flex h-8 w-full items-center rounded-md px-2 text-left text-sm hover:bg-accent"
          >
            <span>All forms</span>
            {!selectedFormId && <Check className="ml-auto size-4" />}
          </button>

          {forms.map((form) => (
            <button
              key={form.id}
              type="button"
              className="flex h-8 w-full items-center rounded-md px-2 text-left text-sm hover:bg-accent"
              onClick={() => chooseForm(form.id)}
            >
              <span className="truncate">{form.title || "Untitled"}</span>
              {form.id === selectedFormId && (
                <Check className="ml-auto size-4 shrink-0" />
              )}
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
