import type { ReactNode } from "react";
import { Exploded, Laptop, Sieve } from "@lucasmarkes/hairline/react";

interface FeatureColumn {
  title: string;
  description: string;
  figure: ReactNode;
}

const features: FeatureColumn[] = [
  {
    title: "A builder that stays out of the way",
    description:
      "Add questions, drag them into order, and choose what is required. Nine field types, validation rules, and a live preview mean you see exactly what respondents will see.",
    figure: <Sieve />,
  },
  {
    title: "Publish with one link",
    description:
      "Every published form gets its own link. Respondents don’t need an account, and you can close the form whenever you want.",
    figure: <Laptop />,
  },
  {
    title: "Made for teams",
    description:
      "Create an workspace, invite teammates by email, and give them the Admin or Editor role. Everyone in the workspace is notified when a new response comes in.",
    figure: <Exploded />,
  },
];

export default function Features() {
  return (
    <section
      id="features"
      className="w-full py-24 md:py-32 lg:py-40"
    >
      <div className="mx-auto flex max-w-content flex-col items-center px-4 md:px-6">
        <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
          <h2 className="text-3xl font-medium leading-[1.15] tracking-tight text-foreground sm:text-4xl md:text-[44px]">
            From first question to final chart
          </h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Build structured forms, share them instantly, and turn raw
            submissions into clear insights with your team.
          </p>
        </div>
        <div className="mt-16 grid w-full grid-cols-1 divide-y divide-border/40 border-y border-border/40 md:mt-24 md:grid-cols-3 md:divide-x md:divide-y-0">
          {features.map((item, index) => (
            <div
              key={item.title}
              className={[
                "group flex flex-col justify-start py-12 md:py-14",
                index === 0 ? "md:pr-10 lg:pr-14" : "",
                index === 1 ? "md:px-10 lg:px-14" : "",
                index === 2 ? "md:pl-10 lg:pl-14" : "",
              ].join(" ")}
            >
              <div className="flex justify-center h-60">
                  {item.figure}
              </div>
              <div className="mt-8 flex flex-col">
                <h3 className="text-base font-medium tracking-tight text-foreground">
                  {item.title}
                </h3>
                <p className="mt-2.5 max-w-[34ch] text-dense leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}