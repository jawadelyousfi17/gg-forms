"use client";

import { useState } from "react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { RowOpen, X } from "@/components/icons";
import { MacSpinner } from "@/components/ui/mac-spinner";

/**
 * The form as respondents see it, in a large dialog. It loads the real
 * page in preview mode, so answers are not saved and no visit is counted.
 */
export const FormPreviewDialog = ({
  formId,
  title,
  open,
  onOpenChange,
}: {
  formId: string;
  title?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) => {
  const [loaded, setLoaded] = useState(false);
  const src = `/f/${formId}?preview=1`;

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (!v) setLoaded(false);
        onOpenChange(v);
      }}
    >
      <DialogContent
        showCloseButton={false}
        className="flex h-[90vh] flex-col gap-0 overflow-hidden rounded-2xl p-0 ring-0 sm:max-w-4xl"
      >
        <DialogTitle className="sr-only">{title || "Preview"}</DialogTitle>
        <DialogDescription className="sr-only">
          Preview of the form. Answers are not saved.
        </DialogDescription>
        {/* Two floating actions over the page, top left. */}
        <div className="absolute top-3 left-3 z-10 flex items-center gap-1.5">
          <DialogClose
            aria-label="Close preview"
            title="Close"
            className="flex size-8 items-center justify-center rounded-full bg-slate-900/70 text-white shadow-sm backdrop-blur transition-colors hover:bg-slate-900/85"
          >
            <X className="size-4" />
          </DialogClose>
          <a
            href={src}
            target="_blank"
            rel="noopener"
            aria-label="Open in new tab"
            title="Open in new tab"
            className="flex size-8 items-center justify-center rounded-full bg-slate-900/70 text-white shadow-sm backdrop-blur transition-colors hover:bg-slate-900/85"
          >
            <RowOpen className="size-4" />
          </a>
        </div>
        <div className="relative flex-1 bg-background">
          {!loaded && (
            <div className="absolute inset-0 flex items-center justify-center">
              <MacSpinner />
            </div>
          )}
          {open && (
            <iframe
              src={src}
              title="Form preview"
              onLoad={(e) => {
                // Same origin: hide the page's own scrollbar (it still scrolls).
                const doc = e.currentTarget.contentDocument;
                if (doc) {
                  const style = doc.createElement("style");
                  style.textContent =
                    "html,body{scrollbar-width:none}html::-webkit-scrollbar,body::-webkit-scrollbar{display:none}";
                  doc.head.appendChild(style);
                }
                setLoaded(true);
              }}
              className="size-full border-0"
              style={{ opacity: loaded ? 1 : 0 }}
            />
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
