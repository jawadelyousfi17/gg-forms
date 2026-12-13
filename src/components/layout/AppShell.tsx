"use client";

import { Suspense, useCallback, useState } from "react";
import { cn } from "@/lib/utils";
import { AppTopbar, NAV_SIDEBAR, WorkspaceDrawer } from "./AppTopbar";
import type { AppShellProps } from "./types";
import { FormProvider } from "@/contexts/FormActionsContext";

export function AppShell({
  fullWidth = false,
  children,
  ...props
}: AppShellProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);
  return (
    <FormProvider>
    <WorkspaceDrawer
      open={drawerOpen}
      onClose={closeDrawer}
      user={props.user}
      organizations={props.organizations}
      active={props.activeOrganization}
      recentForms={props.recentForms}
    />
    <div
      className={cn(
        "flex h-svh w-full overflow-hidden bg-background text-foreground transition-[padding] duration-200 ease-out",
        drawerOpen && "pl-[17rem]",
      )}
    >
      {NAV_SIDEBAR && (
        <Suspense fallback={<aside className="w-[15rem] shrink-0" />}>
          <AppTopbar
            {...props}
            drawerOpen={drawerOpen}
            onToggleDrawer={() => setDrawerOpen((v) => !v)}
          />
        </Suspense>
      )}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden bg-background">
        {/* The bar sits inside the scroll area (sticky) so the page scrolls
            under it and shows through its frosted blur. */}
        <main className="relative flex-1 overflow-y-auto select-text">
          {!NAV_SIDEBAR && (
            <div className="sticky top-0 z-30">
              <Suspense fallback={<header className="h-13" />}>
                <AppTopbar
                  {...props}
                  drawerOpen={drawerOpen}
                  onToggleDrawer={() => setDrawerOpen((v) => !v)}
                />
              </Suspense>
            </div>
          )}
          <div
            className={cn(
              // Room for the bottom tab bar on phones.
              "w-full px-5 pt-6 pb-28 md:px-8 md:pb-6",
              !fullWidth &&
                "mx-auto max-w-content has-[[data-full-width]]:max-w-none",
            )}
          >
            {children}
          </div>
        </main>
      </div>
    </div>
    </FormProvider>
  );
}
