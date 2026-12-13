import Link from "next/link";
import { CircleCheckIcon } from "@/components/icons";

export const ThankYou = ({ formId, preview }: { formId?: string; preview?: string }) => {
  let redirectUrl = `/f/${formId}`;
  if (preview) redirectUrl += "?preview=1";
  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-5 px-6 pt-[18vh] pb-16 text-center">
      <CircleCheckIcon className="size-12 text-blue-600" />
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Thank you!</h1>
        <p className="text-muted-foreground">Your response was recorded.</p>
      </div>
      {formId && (
        <Link
          href={redirectUrl}
          className="mt-1 inline-flex h-10 items-center rounded-lg border border-border/70 bg-background px-4 text-sm font-medium shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-colors hover:bg-slate-50"
        >
          Submit another response
        </Link>
      )}
    </div>
  );
};
