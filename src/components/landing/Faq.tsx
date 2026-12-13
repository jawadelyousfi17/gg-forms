import type { ReactNode } from "react";
import Link from "next/link";
import { CaretDownBold } from "@/components/icons";
import { SectionHead } from "./Section";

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
        <Link href="/terms" className="font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400">
          Terms of Service
        </Link>
        .
      </>
    ),
  },
];

export default function Faq() {
  return (
    <section id="faq" className="mx-auto flex w-full max-w-5xl scroll-mt-16 flex-col gap-8 px-4 py-20 md:px-6 md:py-28">
      <SectionHead
        title="Questions, answered"
        sub="Everything you need to know before creating your first form."
      />
      <div className="flex max-w-3xl flex-col gap-2">
        {faqs.map((item) => (
          <details
            key={item.question}
            className="group rounded-2xl bg-slate-50 dark:bg-white/[0.03]"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-6 rounded-2xl px-5 py-4 font-medium outline-none focus-visible:ring-3 focus-visible:ring-blue-500/20 [&::-webkit-details-marker]:hidden">
              {item.question}
              <CaretDownBold className="size-3.5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
            </summary>
            <div className="px-5 pb-4 text-sm text-muted-foreground">
              {item.answer}
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
