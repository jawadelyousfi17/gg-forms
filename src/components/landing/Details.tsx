import {
  LandExport,
  LandLock,
  LandPulse,
  LandShield,
  NavInsights,
  NavNotifications,
} from "@/components/icons";
import type { Icon } from "@/components/icons";
import { IconDot, SectionHead } from "./Section";

const details: { icon: Icon; title: string; description: string }[] = [
  { icon: LandLock, title: "Private by default", description: "Only members of your workspace can see your forms and submissions." },
  { icon: LandShield, title: "Sign in securely", description: "Email and password or Google. Passwords are hashed and connections use HTTPS." },
  { icon: LandExport, title: "Stay in control", description: "Export your data and manage your account from one place." },
  { icon: NavNotifications, title: "Keep your team informed", description: "Updates for invitations, form activity and new submissions." },
  { icon: NavInsights, title: "See the trends", description: "Charts for every question and a stats page for each form." },
  { icon: LandPulse, title: "Know what’s running", description: "Check the public status page whenever you need it." },
];

export default function Details() {
  return (
    <section className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 py-20 md:px-6 md:py-28">
      <SectionHead
        title="Built for the work behind every form"
        sub="Practical controls, clear updates and reliable access, in every form your team shares."
      />
      <div className="grid gap-x-8 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
        {details.map((d) => (
          <div key={d.title} className="flex items-start gap-3">
            <IconDot icon={d.icon} tone="slate" />
            <div className="flex flex-col gap-0.5">
              <h3 className="text-sm font-medium">{d.title}</h3>
              <p className="text-sm text-muted-foreground">{d.description}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
