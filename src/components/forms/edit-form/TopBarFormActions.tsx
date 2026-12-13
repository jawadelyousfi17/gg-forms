import { Spinner } from "@/components/ui/spinner";
import { useForm } from "@/contexts/FormActionsContext";
import {
  Check,
  Copy,
  Plus,
  Send,
  RedoIcon,
  UndoIcon,
} from "@/components/icons";
import { cn } from "cn";
import { type ReactNode, useEffect, useState } from "react";
import { toast } from "react-hot-toast";

/** "New form": one sharp button that creates a blank form. */
const NewFormButton = ({
  creating,
  onCreate,
}: {
  creating: boolean;
  onCreate: () => void;
}) => (
  <button
    type="button"
    onClick={onCreate}
    disabled={creating}
    className="flex h-full items-center gap-1.5 bg-blue-600 px-5 text-sm font-medium text-white outline-none transition-[background-color,box-shadow] hover:bg-blue-700 focus:ring-3 focus:ring-inset focus:ring-white/40 disabled:opacity-70"
  >
    {creating ? <Spinner className="size-4" /> : <Plus className="size-4" />}
    New form
  </button>
);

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
    className="flex size-9 items-center justify-center rounded-lg text-foreground transition-colors hover:bg-slate-200/60 hover:text-foreground disabled:pointer-events-none disabled:opacity-35 dark:hover:bg-white/[0.04]"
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
        creating={actions.creating}
        onCreate={() => actions.onCreate()}
      />
    );
  }

  const busy = actions.saving || actions.publishing;
  const shared = actions.status === "PUBLISHED" || actions.status === "CLOSED";

  return (
    <div className="flex items-center gap-1.5 pr-3 md:pr-4">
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
          className="flex h-9 items-center gap-1.5 rounded-[3px] bg-blue-600 px-3.5 text-sm font-medium text-white outline-none focus:ring-3 focus:ring-blue-500/30 transition-colors hover:bg-blue-700 disabled:opacity-70"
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
