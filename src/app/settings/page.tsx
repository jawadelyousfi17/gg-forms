"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, Download, Trash2 } from "@/components/icons";
import { toast } from "react-hot-toast";
import { downloadFile } from "@/lib/utils";
import ActionDialog from "@/components/organization/action-dialog";
import { useAction } from "@/hooks/use-action";
import ErrorCard from "@/components/organization/error-card";
import { Spinner } from "@/components/ui/spinner";
import {
  PageShell,
  PageTitle,
  SectionTitle,
  btn,
  fieldClass,
} from "@/components/layout/PageShell";
import {
  deleteAccountSchema,
  updateNameSchema,
} from "@/schemas/account.schema";
import {
  handleGetAccount,
  handleUpdateName,
  handleDeleteAccount,
  handleExportMyData,
} from "@/server/actions/account.actions";

export default function SettingsPage() {
  const [name, setName] = useState("");
  const [savedName, setSavedName] = useState("");
  const [email, setEmail] = useState("");
  const [confirmationEmail, setConfirmationEmail] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);
  const deleteAccount = useAction();

  useEffect(() => {
    handleGetAccount().then((result) => {
      if (result.success) {
        setName(result.data.name);
        setSavedName(result.data.name);
        setEmail(result.data.email);
      } else setError(result.message);
    });
  }, []);

  async function saveName() {
    const parsed = updateNameSchema.safeParse({ name });
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }
    setError("");
    setSaving(true);
    const result = await handleUpdateName({ name });
    setSaving(false);
    if (!result.success) setError(result.message);
    else {
      setSavedName(name);
      toast.success("Saved");
    }
  }

  async function exportMyData() {
    setExporting(true);
    const result = await handleExportMyData();
    setExporting(false);
    if (!result.success) {
      toast.error(result.message);
      return;
    }
    downloadFile({
      data: result.data,
      fileName: "my-data.json",
      mimeType: "application/json",
    });
  }

  return (
    <PageShell
      width="max-w-lg"
      right={
        <Link href="/organizations" className={btn.ghost}>
          <ChevronLeft className="size-4 text-muted-foreground" />
          Back
        </Link>
      }
    >
      <PageTitle title="Settings" sub={email || " "} />

      <section className="flex flex-col gap-4">
        <SectionTitle>Profile</SectionTitle>
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium">Name</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && saveName()}
            className={fieldClass}
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium">Email</span>
          <input value={email} disabled className={fieldClass} />
        </label>
        {error && <ErrorCard message={error} />}
        <div>
          <button
            type="button"
            onClick={saveName}
            disabled={saving || name === savedName}
            className={btn.primary}
          >
            {saving && <Spinner className="size-4" />}
            Save
          </button>
        </div>
      </section>

      <div className="h-px bg-border/60" />

      <section className="flex items-center justify-between gap-4">
        <div className="flex flex-col">
          <SectionTitle>Your data</SectionTitle>
          <span className="text-sm text-muted-foreground">JSON export</span>
        </div>
        <button
          type="button"
          onClick={exportMyData}
          disabled={exporting}
          className={btn.ghost}
        >
          {exporting ? (
            <Spinner className="size-4" />
          ) : (
            <Download className="size-4 text-muted-foreground" />
          )}
          Download
        </button>
      </section>

      <div className="h-px bg-border/60" />

      <section className="flex items-center justify-between gap-4">
        <div className="flex flex-col">
          <SectionTitle tone="danger">Delete account</SectionTitle>
          <span className="text-sm text-muted-foreground">Permanent</span>
        </div>
        <button
          type="button"
          onClick={deleteAccount.open}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 dark:hover:bg-red-500/10"
        >
          <Trash2 className="size-4" />
          Delete
        </button>

        <ActionDialog
          dialog={deleteAccount}
          title="Delete your account?"
          description={`Type ${email} to confirm.`}
          submitLabel="Delete account"
          variant="destructive"
          onAction={async () => {
            const parsed = deleteAccountSchema.safeParse({ confirmationEmail });
            if (!parsed.success) {
              return { success: false, message: parsed.error.issues[0].message };
            }
            if (parsed.data.confirmationEmail !== email) {
              return { success: false, message: "Email does not match" };
            }
            return handleDeleteAccount(confirmationEmail);
          }}
        >
          <input
            aria-label="Email"
            value={confirmationEmail}
            onChange={(e) => setConfirmationEmail(e.target.value)}
            placeholder={email}
            className={fieldClass}
          />
        </ActionDialog>
      </section>
    </PageShell>
  );
}
