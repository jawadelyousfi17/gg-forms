"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft } from "@/components/icons";
import { Spinner } from "@/components/ui/spinner";
import { handleCreateOrganization } from "@/server/actions/organization.actions";
import { organizationSchema } from "@/schemas/organization.schema";
import { AuthError } from "@/components/auth/AuthShell";
import { PageShell, PageTitle, btn, fieldClass } from "@/components/layout/PageShell";
import { cn } from "cn";

export default function NewOrganizationPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    const parsed = organizationSchema.safeParse({ name, description });
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }

    setIsLoading(true);
    const res = await handleCreateOrganization({ name, description });
    if (!res.success) {
      setIsLoading(false);
      setError(res.message);
      return;
    }

    router.push(`/organizations/${res.data.id}/forms`);
    router.refresh();
  }

  return (
    <PageShell
      width="max-w-lg"
      right={
        <Link href="/organizations?all=1" className={btn.ghost}>
          <ChevronLeft className="size-4 text-muted-foreground" />
          Workspaces
        </Link>
      }
    >
      <PageTitle title="New workspace" />

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        <AuthError message={error} />
        <label className="flex flex-col gap-1.5">
          <span className="flex items-center justify-between text-sm font-medium">
            Name
            <span className="text-xs font-normal text-muted-foreground tabular-nums">
              {name.length}/48
            </span>
          </span>
          <input
            autoFocus
            maxLength={48}
            placeholder="Transcendence Studio"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={fieldClass}
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="flex items-center justify-between text-sm font-medium">
            Description
            <span className="text-xs font-normal text-muted-foreground tabular-nums">
              {description.length}/140
            </span>
          </span>
          <textarea
            rows={3}
            maxLength={140}
            placeholder="Optional"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={cn(fieldClass, "h-auto resize-none py-2.5")}
          />
        </label>
        <div className="flex items-center justify-end gap-2 pt-1">
          <Link href="/organizations?all=1" className={btn.ghost}>
            Cancel
          </Link>
          <button type="submit" disabled={isLoading} className={btn.primary}>
            {isLoading && <Spinner className="size-4" />}
            {isLoading ? "Creating" : "Create workspace"}
          </button>
        </div>
      </form>
    </PageShell>
  );
}
