import { cn } from "cn"
import { MacSpinner } from "@/components/ui/mac-spinner"

/** The app's small spinner: the macOS-style one, in the current text colour. */
function Spinner({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <MacSpinner
      data-slot="spinner"
      className={cn("size-4 text-current", className)}
      {...props}
    />
  )
}

export { Spinner }
