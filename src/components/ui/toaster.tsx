"use client";

import { Toaster as HotToaster } from "react-hot-toast";

/** App-wide toasts (react-hot-toast), styled to match the app's panels. */
export function Toaster() {
  return (
    <HotToaster
      position="top-center"
      gutter={8}
      toastOptions={{
        duration: 3500,
        className:
          "!rounded-xl !bg-popover !text-popover-foreground !text-sm !font-medium !px-3.5 !py-2.5 !shadow-[0_12px_32px_-8px_rgba(0,0,0,0.18),0_0_0_1px_rgba(0,0,0,0.06)] dark:!ring-1 dark:!ring-white/10",
        success: { iconTheme: { primary: "#10b981", secondary: "#fff" } },
        error: { iconTheme: { primary: "#ef4444", secondary: "#fff" }, duration: 5000 },
      }}
    />
  );
}
