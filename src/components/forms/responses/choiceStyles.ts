/**
 * Shared look for single and multiple choice rows on the public form, in
 * the builder's style: the radio or checkbox, then the label.
 * Blue when picked.
 */
export const choiceRowClass =
  "group flex h-11 w-full max-w-[16rem] cursor-pointer items-stretch overflow-hidden rounded-lg border border-border/70 bg-background text-left font-medium shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-colors " +
  "hover:bg-slate-50/60 dark:hover:bg-white/[0.03] " +
  "has-[[data-state=checked]]:border-blue-300 has-[[data-state=checked]]:bg-blue-50/50 dark:has-[[data-state=checked]]:bg-blue-500/10 " +
  "has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-blue-500/15";

/** The radio or checkbox at the start of a choice row. */
export const choiceMarkClass = "flex shrink-0 items-center pl-3.5";

/** The control inside the marker. */
export const choiceControlClass =
  "size-4.5 border-2 border-muted-foreground/40 after:hidden focus-visible:ring-0 data-[state=checked]:border-blue-600 data-[state=checked]:bg-blue-600 data-[state=checked]:text-white";

/** Field frame shared by text inputs and the dropdown. */
export const fieldFrameClass =
  "rounded-lg border border-border/70 bg-background shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-colors hover:bg-slate-50/60 focus-within:border-blue-300 focus-within:bg-background focus-within:ring-3 focus-within:ring-blue-500/10 dark:hover:bg-white/[0.03]";
