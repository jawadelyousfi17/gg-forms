import {
  NavForms,
  NavIntegrations,
  NavMembers,
  NavNotifications,
  NavUser,
  Plus,
} from "@/components/icons";

const rows = [
  { title: "Course Feedback - Web Development Bootcamp", status: "Live", meta: "14 submissions · 2d" },
  { title: "Job Application - Frontend Developer", status: "Live", meta: "10 submissions · 1w" },
  { title: "Customer Satisfaction Survey 2026", status: "Closed", meta: "24 submissions · 3w" },
  { title: "Team Offsite Planning", status: "Draft", meta: "No submissions yet · 3w" },
];

/** Light, static picture of the form list, drawn with the app's own styles. */
export default function HeroPreview() {
  return (
    <div
      aria-hidden
      className="pointer-events-none overflow-hidden rounded-xl bg-background text-left shadow-[0_1px_2px_rgba(15,23,42,0.06),0_12px_40px_rgba(15,23,42,0.08)] select-none"
    >
      <div className="flex h-12 items-center justify-between bg-slate-50 px-3 text-sm">
        <div className="flex items-center gap-1">
          <span className="flex items-center gap-2 px-2">
            <span className="flex size-6 items-center justify-center rounded-full bg-slate-200 text-slate-500">
              <NavUser className="size-3.5" />
            </span>
            1337
          </span>
          <span className="flex items-center gap-2 px-3 font-medium text-blue-600">
            <NavForms className="size-[18px]" /> Forms
          </span>
          <span className="hidden items-center gap-2 px-3 text-foreground/80 sm:flex">
            <NavMembers className="size-[18px]" /> Members
          </span>
          <span className="hidden items-center gap-2 px-3 text-foreground/80 md:flex">
            <NavIntegrations className="size-[18px]" /> Integrations
          </span>
          <span className="hidden items-center gap-2 px-3 text-foreground/80 lg:flex">
            <NavNotifications className="size-[18px]" /> Notifications
          </span>
        </div>
        <span className="flex h-8 items-center gap-1.5 rounded-lg bg-blue-600 px-3 font-medium text-white">
          <Plus className="size-4" /> New form
        </span>
      </div>
      <div className="mx-auto flex max-w-3xl flex-col gap-4 px-4 py-8 md:px-8">
        <div className="flex flex-col">
          <span className="text-xl font-semibold tracking-tight">Forms</span>
          <span className="text-sm text-muted-foreground">4 forms</span>
        </div>
        <div className="flex flex-col gap-1.5">
          {rows.map((r) => (
            <div key={r.title} className="flex flex-col gap-0.5 rounded-xl bg-slate-50 px-4 py-3">
              <span className="truncate font-medium">{r.title}</span>
              <span className="text-sm text-muted-foreground">
                <span className="text-foreground">{r.status}</span> · {r.meta}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
