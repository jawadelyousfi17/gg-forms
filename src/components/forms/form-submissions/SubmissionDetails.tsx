import { useConfirm } from "@/components/ui-custom/ConfirmationModal";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn, showAnswer } from "@/lib/utils";
import { deleteSubmission } from "@/server/actions/form.actions";
import { FormResponse } from "@/types/forms.types";
import { Trash } from "@/components/icons";
import { useState } from "react";
import { toast } from "react-hot-toast";
import { Spinner } from "@/components/ui/spinner";

export const SubmissionDetails = ({
  form,
  questions,
  answers,
  setAnswers,
  setDeleted,
  canDelete,
}: {
  canDelete: boolean;
  setAnswers: (a: FormResponse["submissions"][number] | null) => void;
  form: FormResponse;
  questions: FormResponse["questions"];
  answers: FormResponse["submissions"][number] | null | undefined;
  setDeleted: (id: string | null) => void;
}) => {
  const { confirmAction, ConfirmationDialog } = useConfirm({
    text: "Are you sure you want to delete this submission?",
  });

  const [deleting, setDeleting] = useState(false);

  const answersStrings = questions.map((question) => {
    const answer = answers?.answers.find(
      (answer) => answer.questionId === question.id,
    );
    return showAnswer(answer);
  });

  const handleDelete = async () => {
    const ok = await confirmAction();
    if (ok) {
      const id = answers?.id;
      if (!id) return;
      setDeleted(id);
      setDeleting(true);
      const res = await deleteSubmission(id);
      if (!res) toast.error("Can not delete this submission");
      setAnswers(null);
      setDeleted(null);
      setDeleting(false);
    }
  };

  const submittedAt = answers?.submittedAt
    ? new Date(answers.submittedAt).toLocaleString(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : null;
  const answered = answersStrings.filter((a) => a !== "—").length;

  return (
    <Dialog
      open={!!answers}
      onOpenChange={(v) => {
        if (!v) setAnswers(null);
      }}
    >
      {ConfirmationDialog}
      <DialogContent className="flex max-h-[85vh] flex-col gap-0 overflow-hidden rounded-2xl p-0 ring-0 sm:max-w-3xl">
        <div className="flex flex-col gap-1 border-b border-border/70 px-6 py-5 pr-14">
          <DialogTitle className="truncate text-lg font-semibold tracking-tight">
            {form.title || "Untitled"}
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            {submittedAt ? `Submitted ${submittedAt}` : "Submission details"}
            {" · "}
            {answered} of {questions.length} answered
          </DialogDescription>
        </div>

        <div className="flex-1 overflow-y-auto px-6">
          <dl className="divide-y divide-border/70">
            {questions.map((question, index) => {
              const empty = answersStrings[index] === "—";
              return (
                <div
                  key={question.id}
                  className="grid gap-1.5 py-4 sm:grid-cols-[minmax(0,15rem)_1fr] sm:gap-6"
                >
                  <dt className="text-sm text-muted-foreground">
                    <span className="min-w-0">
                      {question.label}
                      {question.deletedAt && (
                        <span className="ml-1 text-xs">(Deleted)</span>
                      )}
                    </span>
                  </dt>
                  <dd
                    className={cn(
                      "text-[15px] wrap-break-word whitespace-pre-wrap",
                      empty ? "text-muted-foreground/70" : "font-medium",
                    )}
                  >
                    {empty ? "No answer" : answersStrings[index]}
                  </dd>
                </div>
              );
            })}
          </dl>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-border/70 bg-slate-50/60 px-6 py-3 dark:bg-white/[0.02]">
          {canDelete ? (
            <Button
              onClick={handleDelete}
              variant="ghost"
              disabled={deleting}
              className="-ml-2.5 text-destructive hover:bg-destructive/10 hover:text-destructive"
            >
              {deleting ? <Spinner /> : <Trash />} Delete
            </Button>
          ) : (
            <span />
          )}
          <DialogClose asChild>
            <Button variant="outline">Close</Button>
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
};
