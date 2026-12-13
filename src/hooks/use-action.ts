"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { ActionResult } from "@/types/organization.types";

export function useAction() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const open = () => {
    setError(null);
    setIsOpen(true);
  };

  const close = () => setIsOpen(false);

  async function run(action: () => Promise<ActionResult<unknown>>) {
    setIsPending(true);
    setError(null);
    try {
      const res = await action();
      if (res.success) {
        close();
        router.refresh();
      } else {
        setError(res.message);
      }
    } catch {
      setError("Something went wrong");
    } finally {
      setIsPending(false);
    }
  }

  return { isOpen, isPending, error, open, close, run };
}

export type ActionState = ReturnType<typeof useAction>;
