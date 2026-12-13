"use client";

import { Fragment, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { PrefetchKind } from "next/dist/client/components/router-reducer/router-reducer-types";
import { FormPreviewDialog } from "@/components/forms/FormPreviewDialog";
import { cn } from "cn";
import {
  ChevronLeft,
  type Icon,
  NavBuilder,
  NavForms,
  NavUser,
  NavWorkspaces,
  NavSettings,
  NavMoon,
  NavSun,
  NavLogOut,
  NavNew,
  NavSidebar,
  NavInsights,
  NavIntegrations,
  NavMembers,
  NavNotifications,
  NavPreview,
  NavStats,
  NavSubmissions,
} from "@/components/icons";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useTheme } from "next-themes";
import { handleLogout } from "@/server/actions/auth.actions";
import { FormStatusBadge } from "./FormStatusBadge";
import type { AppShellProps } from "./types";
import TopBarFormActions from "../forms/edit-form/TopBarFormActions";

type AppTopbarProps = Pick<
  AppShellProps,
  | "activeOrganization"
  | "activeForm"
  | "recentForms"
  | "user"
  | "unreadNotificationsCount"
  | "organizations"
>;

const roleName = (role: "ADMIN" | "EDITOR") =>
  role === "ADMIN" ? "Admin" : "Editor";

/** Round workspace icon; blue for the current one. */
const OrgTile = ({ current }: { current?: boolean }) => (
  <span
    className={cn(
      "flex size-6 shrink-0 items-center justify-center rounded-full",
      current
        ? "bg-blue-600 text-white"
        : "bg-slate-200 text-slate-500 dark:bg-white/10 dark:text-slate-300",
    )}
  >
    <NavWorkspaces className="size-3.5" />
  </span>
);

const drawerRow =
  "flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-left text-sm text-foreground/80 transition-colors hover:bg-slate-100/80 hover:text-foreground dark:hover:bg-white/[0.06] [&>svg]:size-[18px] [&>svg]:shrink-0 [&>svg]:text-slate-400";

/** Avatar + workspace name at the start of the top bar; opens the drawer. */
function WorkspaceButton({
  active,
  user,
  open,
  onToggle,
}: {
  active: AppShellProps["activeOrganization"];
  user: AppShellProps["user"];
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      aria-controls="workspace-drawer"
      data-state={open ? "open" : "closed"}
      className={cn(
        "group flex h-9 max-w-60 min-w-0 items-center gap-2 rounded-lg py-1 pr-2.5 pl-1 text-left transition-[background-color,box-shadow] outline-none focus:ring-3 focus:ring-blue-500/20",
        "hover:bg-slate-200/60 data-[state=open]:bg-slate-200/60 dark:hover:bg-white/[0.04] dark:data-[state=open]:bg-white/[0.04]",
      )}
    >
      <Avatar className="size-7 after:hidden">
        {user.avatarUrl && <AvatarImage src={user.avatarUrl} alt="" />}
        <AvatarFallback className="bg-slate-200 text-slate-500 dark:bg-white/10 dark:text-slate-300">
          <NavUser className="size-4" />
        </AvatarFallback>
      </Avatar>
      <span className="truncate text-sm font-normal">{active.name}</span>
    </button>
  );
}

/**
 * Left drawer with the account, workspaces and app settings. It sits
 * beside the page (the shell moves the page right), not over it.
 */
export function WorkspaceDrawer({
  open,
  onClose,
  user,
  organizations,
  active,
  recentForms = [],
}: {
  open: boolean;
  onClose: () => void;
  user: AppShellProps["user"];
  organizations: AppShellProps["organizations"];
  active: AppShellProps["activeOrganization"];
  recentForms?: AppShellProps["recentForms"];
}) {
  const { resolvedTheme, setTheme } = useTheme();
  const dark = resolvedTheme === "dark";
  const pathname = usePathname();

  // Close on navigation and on Escape.
  useEffect(() => {
    onClose();
  }, [pathname, onClose]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const sorted = [
    ...organizations.filter((o) => o.id === active.id),
    ...organizations.filter((o) => o.id !== active.id),
  ];

  return (
    <aside
      id="workspace-drawer"
      aria-label="Workspace"
      aria-hidden={!open}
      inert={!open}
      className={cn(
        "fixed inset-y-0 left-0 z-40 flex w-[17rem] flex-col border-r border-border/60 bg-slate-50 transition-transform duration-200 ease-out dark:bg-[#0c0c0e]",
        open ? "translate-x-0" : "-translate-x-full",
      )}
    >
      <div className="flex h-13 shrink-0 items-center gap-2.5 px-3">
        <span className="flex min-w-0 flex-1 items-stretch gap-2.5">
          <Avatar className="size-[34px] self-center after:hidden">
            {user.avatarUrl && <AvatarImage src={user.avatarUrl} alt="" />}
            <AvatarFallback className="bg-slate-200 text-slate-500 dark:bg-white/10 dark:text-slate-300">
              <NavUser className="size-[18px]" />
            </AvatarFallback>
          </Avatar>
          <span className="flex min-w-0 flex-1 flex-col leading-tight">
            <span className="truncate text-sm font-medium">{user.name}</span>
            <span className="truncate text-[11px] text-muted-foreground">
              {user.email}
            </span>
          </span>
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="flex size-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-foreground dark:hover:bg-white/[0.06]"
        >
          <NavSidebar className="size-[18px]" />
        </button>
      </div>

      <div className="no-scrollbar flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto px-2 pt-3">
        <span className="px-2.5 pb-1.5 text-xs text-muted-foreground">
          Workspaces
        </span>
        {sorted.map((org) => {
          const current = org.id === active.id;
          return (
            <Fragment key={org.id}>
            <Link
              href={`/organizations/${org.id}/forms`}
              onClick={onClose}
              aria-current={current ? "page" : undefined}
              className={cn(
                "flex h-10 items-center gap-2.5 rounded-lg px-1.5 text-sm transition-colors",
                current
                  ? "bg-background font-medium text-foreground shadow-[0_1px_2px_rgba(15,23,42,0.06)] dark:bg-white/[0.06]"
                  : "text-foreground/80 hover:bg-slate-100/80 hover:text-foreground dark:hover:bg-white/[0.04]",
              )}
            >
              <OrgTile current={current} />
              <span className="min-w-0 flex-1 truncate">{org.name}</span>
              <span className="pr-1 text-xs font-normal text-muted-foreground">
                {roleName(org.role)}
              </span>
            </Link>
            {current && recentForms.length > 0 && (
              <div className="ml-[18px] flex flex-col gap-0.5 border-l border-border/70 py-1 pl-2">
                {recentForms.slice(0, 5).map((form) => {
                  const href = `/organizations/${org.id}/forms/${form.id}/edit`;
                  const here = pathname.startsWith(
                    `/organizations/${org.id}/forms/${form.id}/`,
                  );
                  return (
                    <Link
                      key={form.id}
                      href={href}
                      onClick={onClose}
                      className={cn(
                        "flex h-8 items-center gap-2 rounded-lg px-2 text-sm transition-colors",
                        here
                          ? "bg-slate-200/60 text-foreground dark:bg-white/[0.06]"
                          : "text-foreground/75 hover:bg-slate-100/80 hover:text-foreground dark:hover:bg-white/[0.04]",
                      )}
                    >
                      <span className="truncate">{form.title || "Untitled"}</span>
                    </Link>
                  );
                })}
              </div>
            )}
            </Fragment>
          );
        })}
      </div>

      <div className="flex shrink-0 flex-col gap-0.5 p-2">
        <Link
          href="/organizations/new"
          onClick={onClose}
          className={drawerRow}
        >
          <NavNew />
          New workspace
        </Link>
        <Link href="/organizations?all=1" onClick={onClose} className={drawerRow}>
          <NavWorkspaces />
          All workspaces
        </Link>
        <Link href="/settings" onClick={onClose} className={drawerRow}>
          <NavSettings />
          Settings
        </Link>
        <button
          type="button"
          onClick={() => setTheme(dark ? "light" : "dark")}
          className={drawerRow}
        >
          {dark ? <NavSun /> : <NavMoon />}
          {dark ? "Light mode" : "Dark mode"}
        </button>
        <button
          type="button"
          onClick={() => handleLogout()}
          className={drawerRow}
        >
          <NavLogOut />
          Log out
        </button>
      </div>
    </aside>
  );
}

/** Top-level tab: icon + label, blue when active. */
const tabClass = (active: boolean) =>
  cn(
    "relative flex h-full shrink-0 items-center gap-2 px-3.5 text-sm font-medium transition-colors outline-none md:px-4",
    active
      ? "text-blue-600 dark:text-blue-400"
      : "text-foreground/75 hover:text-foreground",
  );

const FORM_TABS = ["edit", "submissions", "insights", "stats", "integrations"];

/**
 * Once the open form tab has loaded and the browser is idle, fetch the
 * other tabs of the same form (data included) one after another, so
 * switching tabs shows the page at once. Each one is fetched again when
 * it goes stale or a save invalidates it.
 */
function usePrefetchFormTabs(base: string, formId?: string, current?: string) {
  const router = useRouter();

  useEffect(() => {
    if (!formId) return;
    let cancelled = false;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const hrefs = [
      ...FORM_TABS.filter((t) => t !== current).map(
        (t) => `${base}/forms/${formId}/${t}`,
      ),
      `${base}/forms`,
    ];

    const prefetch = (href: string) => {
      if (cancelled) return;
      // "full" includes the page's data, not just its loading skeleton.
      router.prefetch(href, {
        kind: "full" as PrefetchKind,
        onInvalidate: () => prefetch(href),
      });
    };
    // Spread them out so they never compete with the page being used.
    const start = () =>
      hrefs.forEach((href, i) =>
        timers.push(setTimeout(() => prefetch(href), i * 200)),
      );

    const idle =
      typeof window.requestIdleCallback === "function"
        ? window.requestIdleCallback(start, { timeout: 2000 })
        : undefined;
    if (idle === undefined) timers.push(setTimeout(start, 500));

    return () => {
      cancelled = true;
      if (idle !== undefined) window.cancelIdleCallback(idle);
      timers.forEach(clearTimeout);
    };
  }, [base, formId, current, router]);
}

const Tab = ({
  href,
  icon: Icon,
  label,
  active,
  external,
  count,
}: {
  href: string;
  icon: Icon;
  label: string;
  active: boolean;
  external?: boolean;
  count?: number;
}) => (
  <Link
    href={href}
    aria-current={active ? "page" : undefined}
    target={external ? "_blank" : undefined}
    className={tabClass(active)}
  >
    <Icon
      className={cn(
        "size-[18px]",
        active ? "text-blue-500" : "text-muted-foreground",
      )}
    />
    <span className="hidden sm:inline">{label}</span>
    {count ? (
      <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-500 px-1.5 text-[11px] font-medium text-white tabular-nums">
        {count > 9 ? "9+" : count}
      </span>
    ) : null}
  </Link>
);

export function AppTopbar({
  drawerOpen,
  onToggleDrawer,
  activeOrganization,
  activeForm,
  user,
  unreadNotificationsCount,
}: AppTopbarProps & { drawerOpen: boolean; onToggleDrawer: () => void }) {
  const pathname = usePathname();
  const base = `/organizations/${activeOrganization.id}`;
  const formMatch = pathname.match(
    /^\/organizations\/[^/]+\/forms\/([^/]+)\/(edit|submissions|insights|stats|integrations)/,
  );
  const formId = formMatch?.[1];
  const formTab = formMatch?.[2];
  const [previewOpen, setPreviewOpen] = useState(false);
  usePrefetchFormTabs(base, formId, formTab);

  return (
    <header className="flex h-13 shrink-0 items-stretch justify-between gap-2 bg-slate-50 pr-3 md:pr-4 dark:bg-[#0c0c0e]">
      <div className="flex min-w-0 flex-1 items-stretch">
        <div className="flex items-center gap-1 px-2 md:px-3">
          {formId ? (
            <Link
              href={`${base}/forms`}
              className="flex h-9 items-center gap-1 rounded-lg px-2 text-sm font-medium text-muted-foreground transition-[background-color,box-shadow] outline-none focus:ring-3 focus:ring-blue-500/20 hover:bg-slate-200/60 hover:text-foreground dark:hover:bg-white/[0.04]"
            >
              <ChevronLeft className="size-4" />
              <span className="hidden sm:inline">Forms</span>
            </Link>
          ) : (
            <WorkspaceButton
              active={activeOrganization}
              user={user}
              open={drawerOpen}
              onToggle={onToggleDrawer}
            />
          )}
        </div>

        <nav
          aria-label={formId ? "Form" : "Workspace"}
          className="no-scrollbar flex min-w-0 items-stretch overflow-x-auto"
        >
          {formId ? (
            <>
              {activeForm && (
                <span className="hidden max-w-56 min-w-0 items-center gap-2 pr-3 text-sm font-semibold lg:flex">
                  <span className="truncate">
                    {activeForm.title || "Untitled"}
                  </span>
                  <FormStatusBadge status={activeForm.status} />
                </span>
              )}
              <Tab
                href={`${base}/forms/${formId}/edit`}
                icon={NavBuilder}
                label="Builder"
                active={formMatch?.[2] === "edit"}
              />
              <Tab
                href={`${base}/forms/${formId}/submissions`}
                icon={NavSubmissions}
                label="Submissions"
                active={formMatch?.[2] === "submissions"}
              />
              <Tab
                href={`${base}/forms/${formId}/insights`}
                icon={NavInsights}
                label="Insights"
                active={formMatch?.[2] === "insights"}
              />
              <Tab
                href={`${base}/forms/${formId}/stats`}
                icon={NavStats}
                label="Stats"
                active={formMatch?.[2] === "stats"}
              />
              <Tab
                href={`${base}/forms/${formId}/integrations`}
                icon={NavIntegrations}
                label="Integrations"
                active={formMatch?.[2] === "integrations"}
              />
              <button
                type="button"
                onClick={() => setPreviewOpen(true)}
                className={tabClass(previewOpen)}
              >
                <NavPreview
                  className={cn(
                    "size-[18px]",
                    previewOpen ? "text-blue-500" : "text-muted-foreground",
                  )}
                />
                <span className="hidden sm:inline">Preview</span>
              </button>
              <FormPreviewDialog
                formId={formId}
                title={activeForm?.title}
                open={previewOpen}
                onOpenChange={setPreviewOpen}
              />
            </>
          ) : (
            <>
              <Tab
                href={`${base}/forms`}
                icon={NavForms}
                label="Forms"
                active={pathname.startsWith(`${base}/forms`)}
              />
              <Tab
                href={`${base}/members`}
                icon={NavMembers}
                label="Members"
                active={pathname.startsWith(`${base}/members`)}
              />
              <Tab
                href={`${base}/integrations`}
                icon={NavIntegrations}
                label="Integrations"
                active={pathname.startsWith(`${base}/integrations`)}
              />
              <Tab
                href={`${base}/notifications`}
                icon={NavNotifications}
                label="Notifications"
                active={pathname.startsWith(`${base}/notifications`)}
                count={unreadNotificationsCount}
              />
            </>
          )}
        </nav>
      </div>
      <div className="flex shrink-0 items-center gap-1.5">
        <TopBarFormActions />
      </div>
    </header>
  );
}
