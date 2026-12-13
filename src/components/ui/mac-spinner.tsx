import { cn } from "cn";

/**
 * macOS-style activity indicator: 12 spokes whose brightness steps around
 * the circle. Pure CSS (see .mac-spinner in globals.css).
 */
export function MacSpinner({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      role="status"
      aria-label="Loading"
      {...props}
      className={cn("mac-spinner relative inline-block size-6 shrink-0 text-muted-foreground", className)}
    >
      {Array.from({ length: 12 }, (_, i) => (
        <span
          key={i}
          style={{
            transform: `rotate(${i * 30}deg)`,
            animationDelay: `${(i - 12) * (0.5 / 12)}s`,
          }}
        />
      ))}
    </span>
  );
}

/** A page-sized loading state: the spinner centred in the content area. */
export function PageSpinner() {
  return (
    <div data-full-width className="flex min-h-[50vh] items-center justify-center">
      <MacSpinner />
    </div>
  );
}
