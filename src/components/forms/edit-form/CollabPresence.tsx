import { initials } from "@/lib/utils";
import type { Peer } from "@/lib/collab";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "cn";

const MAX_AVATARS = 3;

const firstName = (name: string) => name.trim().split(/\s+/)[0] || name;

/** Who else is here: a small floating pill, top right of the editor. */
export const CollabPresence = ({
  peers,
  status,
}: {
  peers: Peer[];
  status: "connecting" | "live" | "offline";
}) => {
  // One avatar per person, even with the form open in several tabs.
  const people = [...new Map(peers.map((p) => [p.userId, p])).values()];
  const offline = status === "offline";

  // Nothing to show when you are alone and connected.
  if (!offline && people.length === 0) return null;

  const shown = people.slice(0, MAX_AVATARS);
  const hidden = people.length - shown.length;
  const label = offline
    ? "Reconnecting..."
    : people.length === 1
      ? `${firstName(people[0].name)} is here`
      : `${firstName(people[0].name)} and ${people.length - 1} other${people.length > 2 ? "s" : ""}`;

  return (
    // Takes no space in the page; the pill floats over the top right.
    <div className="pointer-events-none sticky top-3 z-30 flex h-0 justify-end">
      <div
        role="status"
        className={cn(
          "pointer-events-auto flex h-9 items-center gap-2 rounded-full border bg-background/85 py-1 pr-3.5 pl-1 text-xs shadow-[0_4px_16px_-4px_rgba(0,0,0,0.12)] backdrop-blur-md animate-in fade-in-0 slide-in-from-top-1",
          offline &&
            "border-amber-300/60 bg-amber-50/90 pl-3 text-amber-900 dark:bg-amber-500/10 dark:text-amber-200",
        )}
      >
        {offline ? (
          <Spinner className="size-3.5" />
        ) : (
          <div className="flex -space-x-2">
            {shown.map((peer) => (
              <Tooltip key={peer.userId}>
                <TooltipTrigger asChild>
                  <span
                    style={{ backgroundColor: peer.color }}
                    className="flex size-7 items-center justify-center rounded-full text-[10px] font-medium text-white ring-2 ring-background"
                  >
                    {initials(peer.name)}
                  </span>
                </TooltipTrigger>
                <TooltipContent>
                  {peer.name}
                  {peer.focus === "title"
                    ? " · editing the title"
                    : peer.focus
                      ? " · editing a question"
                      : " · viewing"}
                </TooltipContent>
              </Tooltip>
            ))}
            {hidden > 0 && (
              <span className="flex size-7 items-center justify-center rounded-full bg-muted text-[10px] font-medium text-muted-foreground ring-2 ring-background">
                +{hidden}
              </span>
            )}
          </div>
        )}
        <span className={cn("font-medium", !offline && "text-foreground")}>
          {label}
        </span>
        {!offline && (
          <span className="relative flex size-2" aria-hidden>
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-60" />
            <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
          </span>
        )}
      </div>
    </div>
  );
};
