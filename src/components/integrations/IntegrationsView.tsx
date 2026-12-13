"use client";

import { useState, type ComponentType } from "react";
import { cn } from "cn";
import { toast } from "react-hot-toast";
import { FaSlack } from "react-icons/fa6";
import {
  SiAirtable,
  SiDiscord,
  SiGooglesheets,
  SiHubspot,
  SiMake,
  SiNotion,
  SiTelegram,
  SiZapier,
} from "react-icons/si";
import { PiMicrosoftTeamsLogo, PiWebhooksLogo } from "react-icons/pi";
import { Mail, PopularIcon, Search, X } from "@/components/icons";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";

type Category = "Notifications" | "Data" | "Automation";

type Field = { id: string; label: string; placeholder: string };

type Integration = {
  id: string;
  name: string;
  description: string;
  category: Category;
  icon: ComponentType<{ className?: string }>;
  color: string;
  fields: Field[];
  popular?: boolean;
};

const INTEGRATIONS: Integration[] = [
  {
    id: "slack",
    name: "Slack",
    description: "Post each new response to a Slack channel.",
    category: "Notifications",
    icon: FaSlack,
    color: "#4A154B",
    popular: true,
    fields: [
      { id: "webhook", label: "Incoming webhook URL", placeholder: "https://hooks.slack.com/services/…" },
      { id: "channel", label: "Channel", placeholder: "#form-responses" },
    ],
  },
  {
    id: "discord",
    name: "Discord",
    description: "Send responses to a Discord channel as messages.",
    category: "Notifications",
    icon: SiDiscord,
    color: "#5865F2",
    popular: true,
    fields: [
      { id: "webhook", label: "Channel webhook URL", placeholder: "https://discord.com/api/webhooks/…" },
    ],
  },
  {
    id: "email",
    name: "Email",
    description: "Get an email with the answers every time someone responds.",
    category: "Notifications",
    icon: Mail,
    color: "#2563eb",
    popular: true,
    fields: [
      { id: "to", label: "Send to", placeholder: "team@example.com" },
    ],
  },
  {
    id: "teams",
    name: "Microsoft Teams",
    description: "Share new responses in a Teams channel.",
    category: "Notifications",
    icon: PiMicrosoftTeamsLogo,
    color: "#5059C9",
    fields: [
      { id: "webhook", label: "Workflow webhook URL", placeholder: "https://…" },
    ],
  },
  {
    id: "telegram",
    name: "Telegram",
    description: "A bot message in your group for each response.",
    category: "Notifications",
    icon: SiTelegram,
    color: "#26A5E4",
    fields: [
      { id: "token", label: "Bot token", placeholder: "123456:ABC-…" },
      { id: "chat", label: "Chat ID", placeholder: "-100…" },
    ],
  },
  {
    id: "sheets",
    name: "Google Sheets",
    description: "Add every response as a new row in a spreadsheet.",
    category: "Data",
    icon: SiGooglesheets,
    color: "#34A853",
    popular: true,
    fields: [
      { id: "sheet", label: "Spreadsheet URL", placeholder: "https://docs.google.com/spreadsheets/…" },
    ],
  },
  {
    id: "notion",
    name: "Notion",
    description: "Create a page in a Notion database for each response.",
    category: "Data",
    icon: SiNotion,
    color: "#111111",
    fields: [
      { id: "database", label: "Database link", placeholder: "https://notion.so/…" },
    ],
  },
  {
    id: "airtable",
    name: "Airtable",
    description: "Send responses to an Airtable base and table.",
    category: "Data",
    icon: SiAirtable,
    color: "#18BFFF",
    fields: [
      { id: "base", label: "Base ID", placeholder: "app…" },
      { id: "table", label: "Table name", placeholder: "Responses" },
    ],
  },
  {
    id: "hubspot",
    name: "HubSpot",
    description: "Create or update contacts from form answers.",
    category: "Data",
    icon: SiHubspot,
    color: "#FF7A59",
    fields: [{ id: "portal", label: "Portal ID", placeholder: "12345678" }],
  },
  {
    id: "webhooks",
    name: "Webhooks",
    description: "POST each response as JSON to your own URL.",
    category: "Automation",
    icon: PiWebhooksLogo,
    color: "#0f172a",
    fields: [
      { id: "url", label: "Endpoint URL", placeholder: "https://api.example.com/hooks/forms" },
      { id: "secret", label: "Signing secret (optional)", placeholder: "whsec_…" },
    ],
  },
  {
    id: "zapier",
    name: "Zapier",
    description: "Connect responses to thousands of apps with Zaps.",
    category: "Automation",
    icon: SiZapier,
    color: "#FF4F00",
    fields: [
      { id: "hook", label: "Catch hook URL", placeholder: "https://hooks.zapier.com/…" },
    ],
  },
  {
    id: "make",
    name: "Make",
    description: "Start a Make scenario when a response arrives.",
    category: "Automation",
    icon: SiMake,
    color: "#6D00CC",
    fields: [
      { id: "hook", label: "Webhook URL", placeholder: "https://hook.make.com/…" },
    ],
  },
];

const Logo = ({ item, size = "md" }: { item: Integration; size?: "md" | "lg" }) => {
  const Icon = item.icon;
  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center rounded-xl bg-background shadow-[0_1px_2px_rgba(15,23,42,0.06)]",
        size === "lg" ? "size-12" : "size-10",
      )}
      style={{ color: item.color }}
    >
      <Icon className={size === "lg" ? "size-6" : "size-5"} />
    </span>
  );
};

/** Setup dialog: the fields an integration will need. Not wired up yet. */
const SetupDialog = ({
  item,
  onClose,
  formTitle,
}: {
  item: Integration | null;
  onClose: () => void;
  formTitle?: string;
}) => (
  <Dialog open={!!item} onOpenChange={(v) => !v && onClose()}>
    <DialogContent className="gap-0 overflow-hidden rounded-2xl p-0 ring-0 sm:max-w-md">
      {item && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            toast(`${item.name} isn't available yet. It's coming soon.`);
            onClose();
          }}
        >
          <div className="flex items-center gap-3 border-b border-border/70 px-5 py-4 pr-12">
            <Logo item={item} />
            <div className="flex min-w-0 flex-col">
              <DialogTitle className="text-base font-semibold">
                Connect {item.name}
              </DialogTitle>
              <DialogDescription className="text-sm text-muted-foreground">
                {item.description}
              </DialogDescription>
            </div>
          </div>
          <div className="flex flex-col gap-4 px-5 py-5">
            {item.fields.map((f) => (
              <label key={f.id} className="flex flex-col gap-1.5">
                <span className="text-sm font-medium">{f.label}</span>
                <input
                  placeholder={f.placeholder}
                  className="h-10 rounded-lg border border-border/70 bg-background px-3 text-sm shadow-[0_1px_2px_rgba(15,23,42,0.04)] outline-none placeholder:text-muted-foreground/70 focus:border-blue-300 focus:ring-3 focus:ring-blue-500/10"
                />
              </label>
            ))}
            {formTitle === undefined && (
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-medium">Forms</span>
              <select className="h-10 rounded-lg border border-border/70 bg-background px-3 text-sm shadow-[0_1px_2px_rgba(15,23,42,0.04)] outline-none focus:border-blue-300 focus:ring-3 focus:ring-blue-500/10">
                <option>All forms in this workspace</option>
                <option>Choose forms…</option>
              </select>
            </label>
            )}
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-border/70 bg-slate-50/60 px-5 py-3">
            <span className="text-xs text-muted-foreground">
              Preview only, not connected yet
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="h-9 rounded-lg px-3 text-sm font-medium text-muted-foreground hover:bg-slate-100 hover:text-foreground"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-9 rounded-lg bg-blue-600 px-3.5 text-sm font-medium text-white hover:bg-blue-700"
              >
                Connect
              </button>
            </div>
          </div>
        </form>
      )}
    </DialogContent>
  </Dialog>
);

const CATEGORIES: ("All" | Category)[] = [
  "All",
  "Notifications",
  "Data",
  "Automation",
];

/**
 * Integrations: a header like the forms list, category chips, then a grid
 * of soft cards. Without `formTitle` it is the workspace page (all forms);
 * with it, the same list scoped to one form.
 */
export const IntegrationsView = ({ formTitle }: { formTitle?: string } = {}) => {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"All" | Category>("All");
  const [open, setOpen] = useState<Integration | null>(null);

  const q = query.trim().toLowerCase();
  const shown = INTEGRATIONS.filter(
    (i) =>
      (category === "All" || i.category === category) &&
      (!q ||
        i.name.toLowerCase().includes(q) ||
        i.description.toLowerCase().includes(q) ||
        i.category.toLowerCase().includes(q)),
  );

  return (
    <div data-full-width className="mx-auto flex max-w-4xl flex-col gap-5 pb-12">
      {/* Header: title, count, then search on the right (as on Forms) */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight">
              Integrations
            </h1>
            <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-slate-100 px-2 text-sm font-medium text-muted-foreground tabular-nums">
              {INTEGRATIONS.length}
            </span>
          </div>
          <span className="truncate text-sm text-muted-foreground">
            {formTitle === undefined
              ? "Send responses from every form in this workspace to your apps."
              : `Send responses from ${formTitle || "this form"} to your apps.`}
          </span>
        </div>

        <label
          className={cn(
            "group/search relative flex h-9 shrink-0 cursor-text items-center overflow-hidden rounded-lg transition-[width,background-color,box-shadow] duration-200 ease-out hover:bg-slate-100",
            "w-9 focus-within:w-56 focus-within:bg-slate-100 focus-within:ring-3 focus-within:ring-blue-500/15 sm:focus-within:w-64",
            query && "w-56 bg-slate-100 sm:w-64",
          )}
        >
          <Search className="pointer-events-none absolute left-2.5 size-4 text-muted-foreground group-focus-within/search:text-blue-500" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                if (query) setQuery("");
                else e.currentTarget.blur();
              }
            }}
            placeholder="Search integrations..."
            aria-label="Search integrations"
            className="h-full w-full bg-transparent pr-8 pl-8.5 text-sm outline-none placeholder:text-muted-foreground/70"
          />
          {query && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setQuery("")}
              className="absolute right-1.5 flex size-6 items-center justify-center rounded-md text-muted-foreground hover:bg-foreground/[0.06] hover:text-foreground"
            >
              <X className="size-3.5" />
            </button>
          )}
        </label>
      </div>

      {/* Category chips */}
      <div role="radiogroup" aria-label="Category" className="flex flex-wrap gap-1.5">
        {CATEGORIES.map((c) => {
          const active = category === c;
          const count =
            c === "All"
              ? INTEGRATIONS.length
              : INTEGRATIONS.filter((i) => i.category === c).length;
          return (
            <button
              key={c}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => setCategory(c)}
              className={cn(
                "flex h-8 items-center gap-1.5 rounded-full px-3 text-sm transition-colors",
                active
                  ? "bg-blue-600 text-white"
                  : "bg-slate-100 text-foreground/80 hover:bg-slate-200/70 hover:text-foreground",
              )}
            >
              {c}
              <span
                className={cn(
                  "text-xs tabular-nums",
                  active ? "text-blue-100" : "text-muted-foreground",
                )}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {shown.length === 0 ? (
        <p className="py-16 text-center text-sm text-muted-foreground">
          No integrations match &ldquo;{query}&rdquo;.
        </p>
      ) : (
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => setOpen(item)}
                className="group flex h-full w-full flex-col gap-3 rounded-2xl bg-slate-50 p-4 text-left transition-colors hover:bg-slate-100/80 dark:bg-white/[0.03] dark:hover:bg-white/[0.06]"
              >
                <div className="flex items-start justify-between gap-2">
                  <Logo item={item} />
                  {item.popular && (
                    <PopularIcon
                      aria-label="Popular"
                      className="size-[18px] text-orange-500"
                    />
                  )}
                </div>
                <div className="flex flex-1 flex-col gap-1">
                  <span className="font-medium text-slate-900 dark:text-foreground">
                    {item.name}
                  </span>
                  <span className="text-sm text-slate-500">
                    {item.description}
                  </span>
                </div>
                <span className="flex items-center justify-between text-sm">
                  <span className="text-xs text-muted-foreground">
                    {item.category}
                  </span>
                  <span className="font-medium text-blue-600">Connect</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <SetupDialog
        item={open}
        onClose={() => setOpen(null)}
        formTitle={formTitle}
      />
    </div>
  );
};

export default IntegrationsView;
