"use client";

import type {
  FormWithQuestions,
  QuestionWithOptions,
} from "@/types/forms.types";

import { saveSubmission, updateFormInsight } from "@/server/actions/form.actions";

import {
  type KeyboardEvent as ReactKeyboardEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { cn } from "cn";
import { ArrowLeft, ArrowRight, CircleAlert } from "@/components/icons";
import { isEmpty, validateAnswer } from "@/lib/utils";
import { isLayout } from "@/types/forms.types";
import { parseLogic, visibleIds } from "@/lib/logic";

import { Button } from "../ui/button";
import { Spinner } from "../ui/spinner";
import { toast } from "react-hot-toast";
import { FieldElement } from "./responses/FieldElement";
import { H_POT, OPENED_AT } from "@/lib/constants";

type Page = { title: string; blocks: QuestionWithOptions[] };

/** Split the form into pages at each page break. */
const toPages = (questions: QuestionWithOptions[]): Page[] => {
  const pages: Page[] = [{ title: "", blocks: [] }];
  for (const q of questions) {
    if (q.type === "PAGE_BREAK") pages.push({ title: q.label, blocks: [] });
    else pages[pages.length - 1].blocks.push(q);
  }
  // A break at the very end (or two in a row) should not leave a blank page.
  return pages.filter((p, i) => i === 0 || p.blocks.length > 0);
};

/**
 * One question per page. Headings, text and images stay with the question
 * that follows them (or the last question, at the end); page breaks are
 * not needed here.
 */
const toFocusPages = (questions: QuestionWithOptions[]): Page[] => {
  const pages: Page[] = [];
  let lead: QuestionWithOptions[] = [];
  for (const q of questions) {
    if (q.type === "PAGE_BREAK") continue;
    if (isLayout(q.type)) lead.push(q);
    else {
      pages.push({ title: "", blocks: [...lead, q] });
      lead = [];
    }
  }
  if (lead.length > 0) {
    if (pages.length > 0) pages[pages.length - 1].blocks.push(...lead);
    else pages.push({ title: "", blocks: lead });
  }
  return pages.length > 0 ? pages : [{ title: "", blocks: [] }];
};

/** Headings, text and images, as respondents see them. */
const LayoutBlock = ({ block }: { block: QuestionWithOptions }) => {
  if (block.type === "HEADING")
    return (
      <h2 className="mt-2 text-xl font-semibold tracking-tight">{block.label}</h2>
    );
  if (block.type === "PARAGRAPH")
    return (
      <p className="leading-relaxed whitespace-pre-wrap text-muted-foreground">
        {block.placeholder}
      </p>
    );
  if (block.type === "IMAGE" && block.placeholder)
    return (
      <figure className="flex flex-col gap-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={block.placeholder}
          alt={block.label}
          className="max-h-[28rem] w-full rounded-xl object-cover"
        />
        {block.label && (
          <figcaption className="text-sm text-muted-foreground">
            {block.label}
          </figcaption>
        )}
      </figure>
    );
  return null;
};

const SubmitForm = ({
  form,
  previewOnly = false,
  oneAtATime = false,
  center = false,
  submitText = "",
}: {
  form: FormWithQuestions;
  /** Shown inside the app (e.g. the Style tab): no visit is counted. */
  previewOnly?: boolean;
  /** Show one question per screen, with progress and Enter to continue. */
  oneAtATime?: boolean;
  /** Center the title, questions and buttons (Style → Alignment). */
  center?: boolean;
  /** Text on the last button; empty means "Submit". */
  submitText?: string;
}) => {
  const countRef = useRef<boolean>(false);
  const timeRef = useRef(0);
  const topRef = useRef<HTMLDivElement>(null);
  const qRef = useRef<Record<string, HTMLDivElement | null>>({});
  const searchParams = useSearchParams();
  const preview = previewOnly ? "1" : searchParams.get("preview");
  const router = useRouter();
  const [answers, setAnswers] = useState<Record<string, string | string[]>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fName, setFname] = useState("");
  const [pageIndex, setPageIndex] = useState(0);

  // Logic: what is shown depends on the answers so far.
  const rules = useMemo(
    () =>
      form.questions.map((q) => ({
        id: q.id,
        type: q.type,
        logic: parseLogic(q.logic),
      })),
    [form.questions],
  );
  const shown = useMemo(() => visibleIds(rules, answers), [rules, answers]);
  const visible = useMemo(
    () => form.questions.filter((q) => shown.has(q.id)),
    [form.questions, shown],
  );
  const pages = useMemo(
    () => (oneAtATime ? toFocusPages(visible) : toPages(visible)),
    [visible, oneAtATime],
  );
  // An answer can hide later pages; never point past the last one.
  const currentPage = Math.min(pageIndex, pages.length - 1);
  const page = pages[currentPage];
  const isLastPage = currentPage === pages.length - 1;

  const setAnswer = (questionId: string, value: string | string[]) => {
    setErrors((prev) => {
      const copy = { ...prev };
      delete copy[questionId];
      return copy;
    });
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  };

  /** Check some questions; show errors and scroll to the first one. */
  const check = (questions: QuestionWithOptions[]) => {
    const newErrors: Record<string, string> = {};
    for (const q of questions) {
      if (isLayout(q.type)) continue;
      const value = answers[q.id];
      if (isEmpty(value)) {
        if (q.required) newErrors[q.id] = "Required";
        continue;
      }
      const error = validateAnswer(q.type, value);
      if (error) newErrors[q.id] = error;
    }
    setErrors(newErrors);
    const firstBad = questions.find((q) => newErrors[q.id]);
    if (firstBad)
      qRef.current[firstBad.id]?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    return Object.keys(newErrors).length === 0;
  };

  const goTo = (index: number) => {
    setPageIndex(index);
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleNext = () => {
    if (check(page.blocks)) goTo(currentPage + 1);
  };

  const handleSubmit = async () => {
    if (!check(visible)) {
      // Jump back to the first page that still needs attention.
      const bad = pages.findIndex((p) =>
        p.blocks.some(
          (q) =>
            !isLayout(q.type) &&
            ((q.required && isEmpty(answers[q.id])) ||
              (!isEmpty(answers[q.id]) && validateAnswer(q.type, answers[q.id]))),
        ),
      );
      if (bad !== -1 && bad !== currentPage) goTo(bad);
      return;
    }
    if (preview) {
      setAnswers({});
      setErrors({});
      setIsSubmitting(false);
      router.push(`/f/thank-you?formId=${form.id}&preview=1`);
      return;
    }
    setIsSubmitting(true);

    // Answers to questions hidden by logic are not sent.
    const submitedAnswers = Object.fromEntries(
      Object.entries(answers).filter(([id]) => shown.has(id)),
    );
    if (fName.length > 0) submitedAnswers[H_POT] = fName;
    submitedAnswers[OPENED_AT] = String(Date.now() - timeRef.current);
    const { ok, error } = await saveSubmission(form.id, submitedAnswers);
    if (!ok) {
      toast.error(error ?? "Could not send your response");
    } else {
      setAnswers({});
      setErrors({});
      setIsSubmitting(false);
      router.push(`/f/thank-you?formId=${form.id}`);
      return;
    }
    setIsSubmitting(false);
  };

  useEffect(() => {
    timeRef.current = Date.now();
  }, []);

  useEffect(() => {
    const updateInsight = async () => {
      await updateFormInsight(form.id, document.referrer || undefined);
    };
    if (preview) return;
    if (countRef.current) return;
    countRef.current = true;
    updateInsight();
  }, [form.id, preview]);

  const hasRequired = form.questions.some((q) => q.required);

  // One at a time: focus the question's field on each new screen, and let
  // Enter move on (Shift+Enter still makes a new line in long answers).
  const pageRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!oneAtATime || previewOnly) return;
    pageRef.current
      ?.querySelector<HTMLElement>(
        "input:not([type=hidden]):not([name=website]), textarea, [role=radio], [role=checkbox], button[role=combobox]",
      )
      ?.focus({ preventScroll: true });
  }, [currentPage, oneAtATime, previewOnly]);

  const onPageKeyDown = (e: ReactKeyboardEvent) => {
    if (!oneAtATime || e.key !== "Enter" || e.shiftKey) return;
    if ((e.target as HTMLElement).tagName === "TEXTAREA") return;
    if ((e.target as HTMLElement).tagName === "BUTTON") return;
    e.preventDefault();
    if (isLastPage) handleSubmit();
    else handleNext();
  };

  return (
    <div
      ref={topRef}
      className={cn("flex scroll-mt-6 flex-col gap-4", center && "text-center")}
      aria-busy={isSubmitting}
    >
      <div className={cn("mb-6 flex flex-col gap-2 bg-background", center && "items-center")}>
        <span className="text-3xl font-semibold tracking-tight">
          {form.title || "Untitled"}
        </span>
        {hasRequired && (
          <span className="text-sm text-muted-foreground">
            <span className="font-semibold text-blue-600">*</span> Required
          </span>
        )}
      </div>

      {page.title && (
        <h2 className="mt-2 text-2xl font-semibold tracking-tight">{page.title}</h2>
      )}

      <div
        key={currentPage}
        ref={pageRef}
        onKeyDown={onPageKeyDown}
        className={cn(
          "flex flex-col gap-8 animate-in fade-in-0 duration-300",
          oneAtATime && "slide-in-from-bottom-2 pt-2",
        )}
      >
        <div aria-hidden="true" className="hidden">
          <input
            name="website"
            autoComplete="off"
            tabIndex={-1}
            value={fName}
            onChange={(e) => setFname(e.target.value)}
          />
        </div>
        {page.blocks.map((question) =>
          isLayout(question.type) ? (
            <LayoutBlock key={question.id} block={question} />
          ) : (
            <div
              key={question.id}
              ref={(el) => {
                qRef.current[question.id] = el;
              }}
              className={cn("flex flex-col gap-3 rounded", center && "items-center")}
            >
              <span className={cn("flex items-center gap-1", center && "justify-center")}>
                <span className="text-[17px] font-medium tracking-tight">
                  {question.label}
                </span>
                {question.required && (
                  <span
                    title="Required"
                    className="translate-y-[3px] text-lg leading-none font-semibold text-blue-600"
                  >
                    *
                  </span>
                )}
              </span>
              {errors[question.id] && (
                <p
                  role="alert"
                  className="flex w-fit items-center gap-1.5 rounded-lg bg-red-50 px-2.5 py-1 text-xs font-medium text-red-600 dark:bg-red-500/10 dark:text-red-400"
                >
                  <CircleAlert className="size-3.5 shrink-0" />
                  {errors[question.id]}
                </p>
              )}
              <div className={cn("flex w-full flex-col gap-1.5", center && "items-center text-left")}>
                <FieldElement
                  question={question}
                  value={answers[question.id]}
                  onChange={(value) => setAnswer(question.id, value)}
                />
              </div>
            </div>
          ),
        )}
      </div>

      <div
        className={cn("flex items-center gap-2", oneAtATime ? "mt-1" : "mt-4", center && "justify-center")}
      >
        {currentPage > 0 && (
          <Button
            variant="ghost"
            className={cn(
              "h-10",
              oneAtATime &&
                "rounded-lg bg-slate-100 px-4 hover:bg-slate-200/80 dark:bg-white/10 dark:hover:bg-white/15",
            )}
            disabled={isSubmitting}
            onClick={() => goTo(currentPage - 1)}
          >
            <ArrowLeft /> Back
          </Button>
        )}
        {isLastPage ? (
          <Button
            className="h-10 w-fit rounded-lg bg-blue-600 px-4 text-white hover:bg-blue-700"
            disabled={isSubmitting}
            onClick={handleSubmit}
          >
            {submitText.trim() || "Submit"}{" "}
            {isSubmitting ? <Spinner /> : <ArrowRight />}
          </Button>
        ) : (
          <Button
            className="h-10 w-fit rounded-lg bg-blue-600 px-4 text-white hover:bg-blue-700"
            onClick={handleNext}
          >
            Next <ArrowRight />
          </Button>
        )}
      </div>
    </div>
  );
};

export default SubmitForm;
