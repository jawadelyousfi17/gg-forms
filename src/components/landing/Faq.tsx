import type { ReactNode } from "react";
import Link from "next/link";

interface FaqItem {
  question: string;
  answer: ReactNode;
}

const faqs: FaqItem[] = [
  {
    question: "Do respondents need an account?",
    answer: "No. Anyone with the link can fill in a published form.",
  },
  {
    question: "What kinds of questions can I add?",
    answer:
      "Short text, long text, email, number, date, single choice, multiple choice, and dropdown.",
  },
  {
    question: "Who can see the responses?",
    answer: "Only members of the workspace that owns the form.",
  },
  {
    question: "Can I work with my team?",
    answer:
      "Yes. Create an workspace, invite people by email, and give them the Admin or Editor role.",
  },
  {
    question: "Can I take my data with me?",
    answer:
      "Yes. Export responses as CSV, JSON, or XML, and export or delete your personal data from your settings.",
  },
  {
    question: "Is this ready for production use?",
    answer: (
      <>
        Transcendence Forms is a student project built at 1337, so do not rely
        on it for anything critical. See our{" "}
        <Link href="/terms" className="text-link underline underline-offset-4 hover:text-foreground">
          Terms of Service
        </Link>
        .
      </>
    ),
  },
];

export default function Faq() {
  return (
    <section id="faq" className="w-full border-t border-border/50 py-32 md:py-40 lg:py-48">
      <div className="mx-auto max-w-content px-4 md:px-6">
        <div className="mx-auto max-w-3xl">
          <div className="mx-auto flex flex-col items-center justify-center max-w-2xl text-center">
            <h2 className="mt-3 text-3xl font-medium leading-[1.15] tracking-tight text-foreground sm:text-4xl md:text-[44px]">
              Questions, answered.
            </h2>
            <p className="mt-4 max-w-md text-base leading-relaxed text-muted-foreground">
              Everything you need to know before creating your first form.
            </p>
          </div>
          <div className="mt-16 border-y border-border/50 md:mt-20">
            {faqs.map((item) => (
              <details key={item.question} className="group border-b border-border/50 last:border-b-0">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-8 py-6 text-left text-base font-medium text-foreground marker:content-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background [&::-webkit-details-marker]:hidden">
                  {item.question}
                  <span
                    aria-hidden="true"
                    className="flex size-6 shrink-0 items-center justify-center text-xl font-normal text-muted-foreground transition-transform duration-fast group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <div className="grid grid-rows-[0fr] transition-[grid-template-rows] duration-300 ease-out group-open:grid-rows-[1fr]">
                  <div className="overflow-hidden">
                    <div className="max-w-2xl pb-6 pr-14 text-dense leading-relaxed text-muted-foreground">
                      {item.answer}
                    </div>
                  </div>
                </div>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
