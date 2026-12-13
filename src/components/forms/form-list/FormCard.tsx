import type { FormItem } from "@/types/forms.types";
import { FormStatus } from "@/generated/prisma/enums";
import {
  deleteForm,
  getFormById,
} from "@/server/actions/form.actions";
import { cn, downloadFile, timeAgo } from "@/lib/utils";
import {
  BarChart3,
  ChevronRight,
  ExternalLink,
  Eye,
  Inbox,
  Link as LinkIcon,
  Pen,
  Share,
  Trash,
  RowEdit,
  RowInsights,
  RowLink,
  RowMore,
  RowOpen,
  RowPreview,
  RowSubmissions,
} from "@/components/icons";
import { JSX, ReactNode, startTransition, useOptimistic, useState } from "react";
import { FormPreviewDialog } from "@/components/forms/FormPreviewDialog";
import { toast } from "react-hot-toast";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useConfirm } from "@/components/ui-custom/ConfirmationModal";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useRouter } from "next/navigation";
import Link from "next/link";
import CopyButton from "@/components/ui-custom/CopyButton";

const FormCard = ({
  form,
  orgId,
  isAdmin,
}: {
  form: FormItem;
  orgId: string;
  isAdmin: boolean;
}): JSX.Element => {
  // Changes show at once; when the server answers, the list refreshes
  // with the real data (or the change rolls back if it failed).
  const status = form.status;
  const [removed, setRemoved] = useOptimistic(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  // Drafts preview in a dialog; live forms open in a new tab.
  const openPublic = () =>
    status === "PUBLISHED"
      ? window.open(publicUrl, "_blank", "noopener")
      : setPreviewOpen(true);

  const { ConfirmationDialog, confirmAction } = useConfirm({
    text: "Are you sure to delete this form?",
  });

  const handleDelete = async (id: string) => {
    if (!(await confirmAction())) return;
    startTransition(async () => {
      setRemoved(true);
      const ok = await deleteForm(id);
      if (!ok) toast.error("Could not delete the form");
    });
  };

  const handleExport = async () => {
    const formWidthQuestion = await getFormById(form.id);
    if (!formWidthQuestion) {
      toast.error("Can not export this form");
      return;
    }
    const exportedJson = JSON.stringify({
      title: form.title,
      questions: formWidthQuestion.questions.map((question) => ({
        label: question.label,
        type: question.type,
        required: question.required,
        placeholder: question.placeholder ?? "",
        options: question.options.map((option) => option.label),
      })),
    });
    downloadFile({
      data: exportedJson,
      fileName: `${form.title || "form"}-${form.id}.json`,
      mimeType: "application/json",
    });
  };

  const age = timeAgo(new Date(form.createdAt));

  const statusText =
    form.responses > 0 ? (
      `${form.responses} ${form.responses === 1 ? "submission" : "submissions"}`
    ) : (
      "No submissions yet"
    );

  const router = useRouter();
  const base = `/organizations/${orgId}/forms/${form.id}`;
  const tone = STATUS_TONE[status];
  const liveUrl = `${process.env.NEXT_PUBLIC_URL}/f/${form.id}`;
  const publicUrl =
    status === "PUBLISHED" ? `/f/${form.id}` : `/f/${form.id}?preview=1`;

  return (
    <>
      {ConfirmationDialog}
      <FormPreviewDialog
        formId={form.id}
        title={form.title}
        open={previewOpen}
        onOpenChange={setPreviewOpen}
      />
      <div
        className={cn(
          "group relative flex items-center gap-4 rounded-xl bg-slate-50 px-3 py-2.5 transition-colors hover:bg-slate-100/80 focus-within:bg-slate-100/80 dark:bg-white/[0.03] dark:hover:bg-white/[0.06] dark:focus-within:bg-white/[0.06]",
          removed && "hidden",
        )}
      >

        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <Link
            href={`${base}/submissions`}
            className="flex min-w-0 items-center gap-1.5 font-semibold text-foreground outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-2 focus-visible:after:ring-ring"
          >
            <span className="truncate text-[15px]">
              {form.title || "Untitled"}
            </span>
            <ChevronRight className="size-4 shrink-0 -translate-x-1 text-blue-500 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100 group-focus-within:translate-x-0 group-focus-within:opacity-100" />
          </Link>
          <span className="truncate text-sm text-muted-foreground">
            <span className={cn("font-medium", tone.text_class)}>
              {tone.label}
            </span>
            {" · "}
            {statusText}
            {" · "}
            {age}
          </span>
        </div>

        <div className="relative z-10 flex shrink-0 items-center gap-0.5 opacity-100 transition-opacity md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100">
          {isAdmin && (
            <QuickAction
              label="Edit"
              onClick={() => router.push(`${base}/edit`)}
            >
              <RowEdit />
            </QuickAction>
          )}
          <QuickAction
            label="Submissions"
            onClick={() => router.push(`${base}/submissions`)}
          >
            <RowSubmissions />
          </QuickAction>
          <QuickAction
            label="Insights"
            onClick={() => router.push(`${base}/insights`)}
          >
            <RowInsights />
          </QuickAction>
          <QuickAction
            label={status === "PUBLISHED" ? "Open live form" : "Preview"}
            onClick={openPublic}
          >
            {status === "PUBLISHED" ? <RowOpen /> : <RowPreview />}
          </QuickAction>
          {status === "PUBLISHED" && (
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="hidden md:inline-flex">
                  <CopyButton
                    icon={<RowLink />}
                    size="icon"
                    className="size-9 [&_svg:not([class*='size-'])]:size-[18px]"
                    textToCopy={liveUrl}
                  />
                </span>
              </TooltipTrigger>
              <TooltipContent>Copy link</TooltipContent>
            </Tooltip>
          )}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="size-9 [&_svg:not([class*='size-'])]:size-[18px]"
                aria-label={`More actions for ${form.title || "form"}`}
              >
                <RowMore />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {isAdmin && (
                <DropdownMenuItem onClick={() => router.push(`${base}/edit`)}>
                  <Pen /> Edit
                </DropdownMenuItem>
              )}
              <DropdownMenuItem
                onClick={() => router.push(`${base}/submissions`)}
              >
                <Inbox /> Submissions
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => router.push(`${base}/insights`)}
              >
                <BarChart3 /> Insights
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={openPublic}
              >
                {status === "PUBLISHED" ? <ExternalLink /> : <Eye />}
                {status === "PUBLISHED" ? "Open live form" : "Preview"}
              </DropdownMenuItem>
              {status === "PUBLISHED" && (
                <DropdownMenuItem
                  onClick={async () => {
                    await navigator.clipboard.writeText(liveUrl);
                    toast.success("Link copied");
                  }}
                >
                  <LinkIcon /> Copy link
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleExport}>
                <Share /> Export JSON
              </DropdownMenuItem>
              {isAdmin && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    variant="destructive"
                    onClick={() => handleDelete(form.id)}
                  >
                    <Trash /> Delete
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </>
  );
};

/** Icon button with a tooltip, shown on hover beside the form. */
const QuickAction = ({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) => (
  <Tooltip>
    <TooltipTrigger asChild>
      <Button
        variant="ghost"
        size="icon"
        className="hidden size-9 md:inline-flex [&_svg:not([class*='size-'])]:size-[18px]"
        aria-label={label}
        onClick={onClick}
      >
        {children}
      </Button>
    </TooltipTrigger>
    <TooltipContent>{label}</TooltipContent>
  </Tooltip>
);

/** Status shown as a colored word. */
const STATUS_TONE: Record<
  FormStatus,
  { label: string; text_class: string }
> = {
  PUBLISHED: {
    label: "Live",
    text_class: "text-foreground",
  },
  DRAFT: {
    label: "Draft",
    text_class: "text-foreground",
  },
  CLOSED: {
    label: "Closed",
    text_class: "text-muted-foreground",
  },
};

export default FormCard;
