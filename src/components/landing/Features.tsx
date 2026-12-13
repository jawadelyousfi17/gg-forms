import { LandLink, NavBuilder, NavInsights, NavMembers } from "@/components/icons";
import type { Icon } from "@/components/icons";
import { Card, IconDot, SectionHead } from "./Section";

const features: { icon: Icon; title: string; description: string }[] = [
  {
    icon: NavBuilder,
    title: "A builder that stays out of the way",
    description:
      "Add questions, drag them into order and mark what is required. Undo any change, and preview exactly what people will see.",
  },
  {
    icon: LandLink,
    title: "Publish with one link",
    description:
      "Every live form gets its own link. Respondents don’t need an account, and you can close the form whenever you want.",
  },
  {
    icon: NavInsights,
    title: "Answers you can read",
    description:
      "Browse every submission, see charts for each question, and export responses as CSV, JSON or XML.",
  },
  {
    icon: NavMembers,
    title: "Made for teams",
    description:
      "Create a workspace, invite teammates by email as Admin or Editor, and get notified when a response comes in.",
  },
];

export default function Features() {
  return (
    <section id="features" className="mx-auto flex w-full max-w-5xl scroll-mt-16 flex-col gap-8 px-4 py-20 md:px-6 md:py-28">
      <SectionHead
        title="From first question to final chart"
        sub="Build structured forms, share them in seconds, and turn submissions into clear answers with your team."
      />
      <div className="grid gap-3 sm:grid-cols-2">
        {features.map((f) => (
          <Card key={f.title}>
            <IconDot icon={f.icon} />
            <h3 className="mt-1 font-medium">{f.title}</h3>
            <p className="text-sm text-muted-foreground">{f.description}</p>
          </Card>
        ))}
      </div>
    </section>
  );
}
