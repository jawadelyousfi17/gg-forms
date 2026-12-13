import Link from "next/link";
import { ArrowRight } from "@/components/icons";
import { RiveCheck } from "./RiveCheck";

/** Delay for each step of the entrance, one after the other. */
const step = (ms: number) => ({ animationDelay: `${ms}ms` });

export const ThankYou = ({
  accent,
}: {
  /** The form's accent, "#rrggbb", for the check. */
  accent: string;
}) => {
  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-5 px-6 pt-[18vh] pb-16 text-center">
      <RiveCheck color={accent} className="size-24" />
      <div
        className="flex flex-col motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-2 motion-safe:fill-mode-both motion-safe:duration-300"
        style={step(250)}
      >
        <h1 className="text-2xl font-semibold tracking-tight">Thank you!</h1>
      </div>
      {/* Sends people who just filled in a form to make their own. */}
      <Link
        href="/"
        style={step(350)}
        className="group mt-6 inline-flex h-11 items-center gap-3 rounded-full border border-border/70 bg-background py-1 pr-4 pl-1 text-sm shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_24px_-12px_rgba(15,23,42,0.18)] transition-[border-color,box-shadow] hover:border-blue-300 hover:shadow-[0_1px_2px_rgba(15,23,42,0.04),0_10px_28px_-12px_var(--color-blue-600)] motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-2 motion-safe:fill-mode-both motion-safe:duration-300"
      >
        <span className="flex h-9 items-center rounded-full bg-blue-600 px-3.5 text-xs font-semibold tracking-wide text-white">
          GGForms
        </span>
        <span className="font-medium">Make your own form</span>
        <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" />
      </Link>
    </div>
  );
};
