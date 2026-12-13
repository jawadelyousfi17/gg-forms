import { Spinner } from "@/components/ui/spinner";
import { useForm } from "@/contexts/FormActionsContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Check,
  Copy,
  Plus,
  Send,
  RedoIcon,
  UndoIcon,
  CaretDownBold,
  MenuBlankForm,
  MenuImport,
} from "@/components/icons";
import { cn } from "cn";
import { ChangeEvent, type ReactNode, useEffect, useRef, useState } from "react";
import { QuestionsArraySchema } from "@/schemas/form.schema";
import { toast } from "react-hot-toast";
import {
  createNewForm,
  deleteForm,
  saveForm,
} from "@/server/actions/form.actions";
import { useRouter } from "next/navigation";

/**
 * "New form" split button: the main part creates a blank form, the arrow
 * opens the other ways to start (import from a JSON export).
 */
const NewFormButton = ({
  orgId,
  creating,
  onCreate,
}: {
  orgId: string;
  creating: boolean;
  onCreate: () => void;
}) => {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importing, setImporting] = useState(false);

  const importFile = async (file: File) => {
    if (!file.name.toLowerCase().endsWith(".json")) {
      toast.error("Only .json files are allowed");
      return;
    }
    try {
      const data = JSON.parse(await file.text());
      const result = QuestionsArraySchema.safeParse(data);
      if (!result.success) {
        toast.error("Invalid file: " + result.error.issues[0].message);
        return;
      }

      const newForm = await createNewForm({ orgId });
      if (!newForm.form) {
        toast.error("Can not create the form");
        return;
      }

      const saved = await saveForm({
        formId: newForm.form.id,
        data: {
          title: result.data.title,
          questions: result.data.questions.map((q, i) => ({
            ...q,
            id: `quest-${Date.now()}-${i}`,
            logic: null,
          })),
        },
      });
      if (!saved.ok) {
        await deleteForm(newForm.form.id);
        toast.error(saved.error ?? "Can not import the form");
        return;
      }

      toast.success("Form imported");
      router.push(`/organizations/${orgId}/forms/${newForm.form.id}/edit`);
    } catch {
      toast.error("Can not read this file");
    }
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setImporting(true);
    await importFile(file);
    setImporting(false);
  };

  const busy = creating || importing;
  const option =
    "h-9 gap-2.5 rounded-lg px-2.5 text-sm font-medium text-foreground/85 focus:bg-slate-100 focus:text-foreground dark:focus:bg-white/[0.06] [&_svg]:size-[18px] [&_svg]:text-slate-400";

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        onChange={handleFileChange}
        className="hidden"
      />
      <div className="flex h-9 items-stretch rounded-lg bg-blue-600 text-white shadow-[0_1px_2px_rgba(37,99,235,0.35),inset_0_1px_0_rgba(255,255,255,0.14)]">
        <button
          type="button"
          onClick={onCreate}
          disabled={busy}
          className="flex items-center gap-1.5 rounded-l-lg pr-3 pl-3 text-sm font-medium outline-none transition-[background-color,box-shadow] hover:bg-blue-700 focus:ring-3 focus:ring-inset focus:ring-white/40 disabled:opacity-70"
        >
          {busy ? <Spinner className="size-4" /> : <Plus className="size-4" />}
          {importing ? "Importing..." : "New form"}
        </button>
        <span aria-hidden className="w-px self-center h-4 bg-white/30" />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              disabled={busy}
              aria-label="More ways to create a form"
              className="group flex w-8 items-center justify-center rounded-r-lg outline-none transition-[background-color,box-shadow] hover:bg-blue-700 focus:ring-3 focus:ring-inset focus:ring-white/40 data-[state=open]:bg-blue-700 disabled:opacity-70"
            >
              <CaretDownBold className="size-3.5 transition-transform group-data-[state=open]:rotate-180" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            sideOffset={6}
            className="w-52 rounded-xl border-border/70 p-1 shadow-[0_8px_24px_rgba(15,23,42,0.08)]"
          >
            <DropdownMenuItem onClick={onCreate} className={option}>
              <MenuBlankForm />
              Blank form
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => fileInputRef.current?.click()}
              className={option}
            >
              <MenuImport />
              Import JSON
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </>
  );
};

const timeSince = (at: number, now: number) => {
  const s = Math.max(0, Math.round((now - at) / 1000));
  if (s < 10) return "just now";
  if (s < 60) return `${s}s ago`;
  return `${Math.round(s / 60)}m ago`;
};

/**
 * Save as a status button: quiet "Saved 2m ago" when nothing changed,
 * an amber "Save" when there is something to save, "Saving..." meanwhile.
 */
/** Square icon button for undo and redo. */
const HistoryButton = ({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: ReactNode;
}) => (
  <button
    type="button"
    aria-label={label}
    title={label}
    disabled={disabled}
    onClick={onClick}
    className="flex size-9 items-center justify-center rounded-lg text-foreground/75 transition-colors hover:bg-slate-200/60 hover:text-foreground disabled:pointer-events-none disabled:opacity-35 dark:hover:bg-white/[0.04]"
  >
    {children}
  </button>
);

const SaveButton = ({
  saving,
  isDirty,
  savedAt,
  disabled,
  onSave,
}: {
  saving: boolean;
  isDirty: boolean;
  savedAt: number | null;
  disabled: boolean;
  onSave: () => void;
}) => {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!savedAt) return;
    const id = setInterval(() => setNow(Date.now()), 10_000);
    return () => clearInterval(id);
  }, [savedAt]);

  const pending = isDirty;
  return (
    <button
      type="button"
      onClick={onSave}
      disabled={disabled || saving || !pending}
      title="Save (⌘S)"
      className={cn(
        "flex h-9 items-center gap-2 rounded-lg px-3 text-sm font-medium transition-colors outline-none focus:ring-3 focus:ring-blue-500/20",
        pending && !saving
          ? "bg-transparent text-foreground hover:bg-slate-200/60 dark:hover:bg-white/[0.04]"
          : "text-muted-foreground",
      )}
    >
      {saving ? (
        <>
          <Spinner className="size-4" /> Saving...
        </>
      ) : pending ? (
        <>
          Save
        </>
      ) : (
        <>
          <span className="hidden sm:inline">
            {savedAt
              ? `Saved ${timeSince(savedAt, Math.max(now, savedAt))}`
              : "Saved"}
          </span>
        </>
      )}
    </button>
  );
};

/** Live / Closed switch for a form that has been published. */
/** Current status as text; a click flips it between Live and Closed. */
const StatusToggle = ({
  status,
  busy,
  onLive,
  onClose,
}: {
  status: "PUBLISHED" | "CLOSED";
  busy: boolean;
  onLive: () => void | Promise<void>;
  onClose: () => void | Promise<void>;
}) => {
  const [pending, setPending] = useState(false);
  const live = status === "PUBLISHED";
  const flip = async () => {
    setPending(true);
    try {
      await (live ? onClose() : onLive());
    } finally {
      setPending(false);
    }
  };
  return (
    <button
      type="button"
      disabled={busy || pending}
      onClick={flip}
      title={live ? "Close the form" : "Make the form live"}
      className="flex h-9 items-center gap-2 rounded-lg px-3 text-sm font-medium text-foreground transition-[background-color,box-shadow] outline-none hover:bg-slate-200/60 focus:ring-3 focus:ring-blue-500/20 disabled:opacity-70 dark:hover:bg-white/[0.04]"
    >
      {pending && <Spinner className="size-4" />}
      {live ? "Live" : "Closed"}
    </button>
  );
};

/** Copies the form's public link. */
const CopyLinkButton = ({ formId }: { formId: string }) => {
  const url = `${process.env.NEXT_PUBLIC_URL}/f/${formId}`;
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error("Could not copy the link");
    }
  };
  return (
    <button
      type="button"
      onClick={copy}
      title="Copy the form link"
      className="flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-foreground transition-colors outline-none focus:ring-3 focus:ring-blue-500/20 hover:bg-slate-200/60 dark:hover:bg-white/[0.04]"
    >
      {copied ? (
        <Check className="size-4 text-blue-600" />
      ) : (
        <Copy className="size-4 text-muted-foreground" />
      )}
      <span className="hidden sm:inline">{copied ? "Copied" : "Copy link"}</span>
    </button>
  );
};

export const TopBarFormActions = () => {
  const { actions } = useForm();
  const editor = actions?.page === "editor" ? actions : null;

  // Cmd/Ctrl+S saves from anywhere in the editor.
  useEffect(() => {
    if (!editor) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        if (!editor.saving && !editor.publishing) editor.onSave();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [editor]);

  if (!actions) return null;

  if (actions.page === "list") {
    if (!actions.canCreate) return null;
    return (
      <NewFormButton
        orgId={actions.orgId}
        creating={actions.creating}
        onCreate={() => actions.onCreate()}
      />
    );
  }

  const busy = actions.saving || actions.publishing;
  const shared = actions.status === "PUBLISHED" || actions.status === "CLOSED";

  return (
    <div className="flex items-center gap-1.5">
      <div className="flex items-center">
        <HistoryButton
          label="Undo (⌘Z)"
          disabled={!actions.canUndo}
          onClick={actions.onUndo}
        >
          <UndoIcon className="size-4" />
        </HistoryButton>
        <HistoryButton
          label="Redo (⇧⌘Z)"
          disabled={!actions.canRedo}
          onClick={actions.onRedo}
        >
          <RedoIcon className="size-4" />
        </HistoryButton>
      </div>
      <SaveButton
        saving={actions.saving}
        isDirty={actions.isDirty}
        savedAt={actions.savedAt}
        disabled={actions.publishing}
        onSave={() => actions.onSave()}
      />
      {shared ? (
        <>
          <StatusToggle
            status={actions.status as "PUBLISHED" | "CLOSED"}
            busy={busy}
            onLive={() => actions.onPublish()}
            onClose={() => actions.onClose()}
          />
          <CopyLinkButton formId={actions.formId} />
        </>
      ) : (
        <button
          type="button"
          onClick={() => actions.onPublish()}
          disabled={busy}
          className="flex h-9 items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 text-sm font-medium text-white outline-none focus:ring-3 focus:ring-blue-500/20 shadow-[0_1px_2px_rgba(37,99,235,0.35),inset_0_1px_0_rgba(255,255,255,0.12)] transition-colors hover:bg-blue-700 disabled:opacity-70"
        >
          {actions.publishing ? (
            <Spinner className="size-4" />
          ) : (
            <Send className="size-4" />
          )}
          Publish
        </button>
      )}
    </div>
  );
};

export default TopBarFormActions;
