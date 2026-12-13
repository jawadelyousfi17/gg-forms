import { ReactNode } from "react";

export default function AvatarCircle({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-center justify-center size-8 shrink-0 rounded-full bg-secondary text-xs font-medium text-muted-foreground">
      {children}
    </div>
  );
}
