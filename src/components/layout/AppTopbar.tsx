"use client";

import { Fragment, type ReactNode, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { PrefetchKind } from "next/dist/client/components/router-reducer/router-reducer-types";
import { FormPreviewDialog } from "@/components/forms/FormPreviewDialog";
import { StylePanel } from "@/components/forms/style/StylePanel";
import { cn } from "cn";
import {
  TabBack,
  Plus,
  type Icon,
  TabBuilder,
  TabForms,
  NavUser,
  NavWorkspaces,
  NavSettings,
  NavLogOut,
  NavNew,
  NavSidebar,
  TabInsights,
  TabIntegrations,
  TabStyle,
  TabMembers,
  TabNotifications,
  TabPreview,
  TabStats,
  TabSubmissions,
} from "@/components/icons";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
        <div className="flex items-center justify-between pr-1 pb-1 pl-2.5">
          <span className="text-xs text-muted-foreground">Workspaces</span>
          <Link
            href="/organizations/new"
            onClick={onClose}
            aria-label="New workspace"
            title="New workspace"
            className="flex size-6 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-slate-200/60 hover:text-foreground"
          >
            <Plus className="size-3.5" />
          </Link>
        </div>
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
/**
 * Trying the navigation as a left sidebar instead of a top bar: set to
 * false to go back to the top bar.
 */
export const NAV_SIDEBAR = false;

/** Tab icons; false gives text-only tabs. */
const TAB_ICONS = true;
const labelClass = (mobile: boolean) =>
  mobile ? "leading-none" : TAB_ICONS && !NAV_SIDEBAR ? "hidden sm:inline" : undefined;

/**
 * The tab bar at the bottom of the screen on phones. It scrolls sideways
 * when the tabs don't fit; a soft shadow on either edge shows there is
 * more to scroll to, and the scrollbar is hidden.
 */
const BottomBar = ({ label, children }: { label: string; children: ReactNode }) => {
  const ref = useRef<HTMLElement>(null);
  const [edges, setEdges] = useState({ left: false, right: false });
  useEffect(() => {
    const nav = ref.current;
    if (!nav) return;
    const update = () =>
      setEdges({
        left: nav.scrollLeft > 2,
        right: nav.scrollLeft + nav.clientWidth < nav.scrollWidth - 2,
      });
    update();
    nav.addEventListener("scroll", update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(nav);
    return () => {
      nav.removeEventListener("scroll", update);
      observer.disconnect();
    };
  }, []);
  const shade =
    "pointer-events-none absolute inset-y-0 z-10 w-8 transition-opacity duration-200";
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 bg-slate-100 shadow-[0_-1px_0_rgba(15,23,42,0.06)] md:hidden">
      <nav
        ref={ref}
        aria-label={label}
        style={{ scrollbarWidth: "none" }}
        className="no-scrollbar flex gap-1 overflow-x-auto px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </nav>
      <span
        aria-hidden
        className={cn(
          shade,
          "left-0 bg-[linear-gradient(to_right,rgba(15,23,42,0.14),transparent)]",
          edges.left ? "opacity-100" : "opacity-0",
        )}
      />
      <span
        aria-hidden
        className={cn(
          shade,
          "right-0 bg-[linear-gradient(to_left,rgba(15,23,42,0.14),transparent)]",
          edges.right ? "opacity-100" : "opacity-0",
        )}
      />
    </div>
  );
};

/** A tab's solid icon in a round chip; the chip fills with the accent when active. */
const TabIconChip = ({
  icon: Icon,
  active,
  mobile = false,
}: {
  icon: Icon;
  active: boolean;
  mobile?: boolean;
}) => (
  <span
    className={cn(
      "flex shrink-0 items-center justify-center rounded-full transition-colors",
      mobile ? "size-9" : "size-7",
      active
        ? "bg-blue-600 text-white"
        : "bg-slate-300/80 text-slate-700 group-hover/tab:bg-slate-300 group-hover/tab:text-slate-900",
    )}
  >
    <Icon className={mobile ? "size-[19px]" : "size-[15px]"} />
  </span>
);

const tabClass = (active: boolean, mobile = false) =>
  mobile
    ? cn(
        // Bottom bar on phones: icon above label, big touch target.
        "group/tab flex min-w-[4.5rem] flex-1 shrink-0 flex-col items-center justify-center gap-1 rounded-xl px-1.5 py-1.5 text-[11px] font-medium transition-colors outline-none",
        active ? "bg-white text-blue-600 shadow-[0_1px_2px_rgba(15,23,42,0.06)]" : "text-foreground/80",
      )
    : NAV_SIDEBAR
    ? cn(
        "group/tab flex h-10 w-full shrink-0 items-center gap-2.5 rounded-lg px-1.5 text-sm font-medium transition-colors outline-none",
        active
          ? "bg-white text-blue-600 shadow-[0_1px_2px_rgba(15,23,42,0.06)]"
          : "text-foreground/80 hover:bg-slate-200/60 hover:text-foreground",
      )
    : cn(
        // The active tab sits on a white card in the grey bar.
        "group/tab relative flex h-9 shrink-0 items-center gap-2 self-center rounded-lg px-2.5 text-sm font-medium transition-colors outline-none",
        active
          ? "bg-white text-blue-600 shadow-[0_1px_2px_rgba(15,23,42,0.06)]"
          : "text-foreground hover:bg-slate-200/60",
      );

const FORM_TABS = [
  "edit",
  "submissions",
  "insights",
  "stats",
  "integrations",
];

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
  mobile = false,
}: {
  mobile?: boolean;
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
    className={cn(tabClass(active, mobile), mobile && count && "relative")}
  >
    {TAB_ICONS && <TabIconChip icon={Icon} active={active} mobile={mobile} />}
    <span className={labelClass(mobile)}>{label}</span>
    {count ? (
      <span className={cn(mobile ? "absolute top-1 right-[calc(50%-1.4rem)]" : "ml-auto", "flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-500 px-1.5 text-[11px] font-medium text-white tabular-nums")}>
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
  const [styleOpen, setStyleOpen] = useState(false);
  usePrefetchFormTabs(base, formId, formTab);

  const items = (mobile = false) =>
formId ? (
            <>
              {activeForm && !mobile && (
                <span className="hidden max-w-56 min-w-0 items-center gap-2 pr-3 text-sm font-semibold lg:flex">
                  <span className="truncate">
                    {activeForm.title || "Untitled"}
                  </span>
                  <FormStatusBadge status={activeForm.status} />
                </span>
              )}
              <Tab
                mobile={mobile}
                href={`${base}/forms/${formId}/edit`}
                icon={TabBuilder}
                label="Builder"
                active={formMatch?.[2] === "edit"}
              />
              <Tab
                mobile={mobile}
                href={`${base}/forms/${formId}/submissions`}
                icon={TabSubmissions}
                label="Submissions"
                active={formMatch?.[2] === "submissions"}
              />
              <Tab
                mobile={mobile}
                href={`${base}/forms/${formId}/insights`}
                icon={TabInsights}
                label="Insights"
                active={formMatch?.[2] === "insights"}
              />
              <Tab
                mobile={mobile}
                href={`${base}/forms/${formId}/stats`}
                icon={TabStats}
                label="Stats"
                active={formMatch?.[2] === "stats"}
              />
              <Tab
                mobile={mobile}
                href={`${base}/forms/${formId}/integrations`}
                icon={TabIntegrations}
                label="Integrations"
                active={formMatch?.[2] === "integrations"}
              />
              <button
                type="button"
                onClick={() => setStyleOpen((v) => !v)}
                aria-expanded={styleOpen}
                className={tabClass(styleOpen, mobile)}
              >
                {TAB_ICONS && (
                  <TabIconChip icon={TabStyle} active={styleOpen} mobile={mobile} />
                )}
                <span className={labelClass(mobile)}>Style</span>
              </button>
              <button
                type="button"
                onClick={() => setPreviewOpen(true)}
                className={tabClass(previewOpen, mobile)}
              >
                {TAB_ICONS && (
                  <TabIconChip icon={TabPreview} active={previewOpen} mobile={mobile} />
                )}
                <span className={labelClass(mobile)}>Preview</span>
              </button>
            </>
          ) : (
            <>
              <Tab
                mobile={mobile}
                href={`${base}/forms`}
                icon={TabForms}
                label="Forms"
                active={pathname.startsWith(`${base}/forms`)}
              />
              <Tab
                mobile={mobile}
                href={`${base}/members`}
                icon={TabMembers}
                label="Members"
                active={pathname.startsWith(`${base}/members`)}
              />
              <Tab
                mobile={mobile}
                href={`${base}/integrations`}
                icon={TabIntegrations}
                label="Integrations"
                active={pathname.startsWith(`${base}/integrations`)}
              />
              <Tab
                mobile={mobile}
                href={`${base}/notifications`}
                icon={TabNotifications}
                label="Notifications"
                active={pathname.startsWith(`${base}/notifications`)}
                count={unreadNotificationsCount}
              />
            </>
          );

  // Opened from the Style and Preview tabs; rendered once, outside the tabs.
  const overlays = formId ? (
    <>
      <StylePanel
        formId={formId}
        open={styleOpen}
        onClose={() => setStyleOpen(false)}
      />
      <FormPreviewDialog
        formId={formId}
        title={activeForm?.title}
        open={previewOpen}
        onOpenChange={setPreviewOpen}
      />
    </>
  ) : null;

  const start = formId ? (
    <Link
      href={`${base}/forms`}
      className="flex h-9 items-center gap-2 rounded-lg px-2 text-sm font-medium text-muted-foreground transition-[background-color,box-shadow] outline-none focus:ring-3 focus:ring-blue-500/20 hover:bg-slate-200/60 hover:text-foreground dark:hover:bg-white/[0.04]"
    >
      <TabBack className="size-[18px]" />
      <span className={NAV_SIDEBAR ? undefined : "hidden sm:inline"}>Forms</span>
    </Link>
  ) : (
    <WorkspaceButton
      active={activeOrganization}
      user={user}
      open={drawerOpen}
      onToggle={onToggleDrawer}
    />
  );

  if (NAV_SIDEBAR)
    return (
      <aside className="flex h-full w-[15rem] shrink-0 flex-col gap-1 overflow-y-auto bg-slate-100 p-2.5 text-foreground">
        <div className="mb-2 flex items-center">{start}</div>
        <nav
          aria-label={formId ? "Form" : "Workspace"}
          className="flex flex-col gap-0.5 [&>span]:mb-2 [&>span]:flex [&>span]:max-w-none [&>span]:px-2.5"
        >
          {items()}
        </nav>
        {overlays}
        {/* Form actions (undo, save state, publish) or New form. */}
        <div className="mt-auto flex flex-col pt-3 [&>button]:h-10 [&>button]:justify-center [&>button]:rounded-lg [&>div]:flex-wrap [&>div]:gap-y-2 [&>div]:p-0">
          <TopBarFormActions />
        </div>
      </aside>
    );

  return (
    <header className="flex h-13 shrink-0 items-stretch justify-between gap-2 bg-slate-100 text-foreground">
      <div className="flex min-w-0 flex-1 items-stretch">
        <div className="flex items-center gap-1 px-2 md:px-3">{start}</div>

        <nav
          aria-label={formId ? "Form" : "Workspace"}
          className="no-scrollbar hidden min-w-0 items-stretch gap-0.5 overflow-x-auto md:flex"
        >
          {items()}
        </nav>
      </div>
      {/* Phones: the tabs move to a bar at the bottom of the screen. */}
      <BottomBar label={formId ? "Form" : "Workspace"}>{items(true)}</BottomBar>
      {overlays}
      <div className="flex shrink-0 items-stretch">
        <TopBarFormActions />
      </div>
    </header>
  );
}
