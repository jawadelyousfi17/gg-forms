"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { useRef, useState } from "react";

export const useConfirm = ({ text }: { text: string }) => {
  const [open, setOpen] = useState(false);
  const resolveRef = useRef<((value: boolean) => void) | null>(null);

  const confirmAction = (): Promise<boolean> => {
    setOpen(true);
    return new Promise<boolean>((resolve) => {
      resolveRef.current = resolve;
    });
  };

  const handleClose = (result: boolean) => {
    if (resolveRef.current) {
      resolveRef.current(result);
      resolveRef.current = null;
      setOpen(false);
    }
  };

  const ConfirmationDialog = (
    <Dialog
      open={open}
      onOpenChange={(val) => {
        if (!val) handleClose(false);
      }}
    >
      <DialogContent className="sm:max-w-sm bg-background">
        <DialogHeader>
          <DialogTitle>Are you sure</DialogTitle>
          <DialogDescription>{text}</DialogDescription>
        </DialogHeader>
        <DialogFooter className="border-0 bg-background">
          <Button onClick={() => handleClose(false)} variant={"ghost"}>
            Cancel
          </Button>
          <Button
            variant={"destructive"}
            className="border border-destructive"
            onClick={() => handleClose(true)}
          >
            Delete
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );

  return {
    ConfirmationDialog,
    confirmAction,
  };
};
