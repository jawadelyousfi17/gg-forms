"use client";

import { fieldClass } from "@/components/layout/PageShell";

import { useState } from "react";
import { UserPlus } from "@/components/icons";
import { Input } from "@/components/ui/input";
import ActionDialog from "@/components/organization/action-dialog";
import { useAction } from "@/hooks/use-action";
import type { OrganizationRole } from "@/generated/prisma/enums";
import { handleInviteMember } from "@/server/actions/invitation.actions";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { inviteMemberSchema } from "@/schemas/organization.schema";

const INITIAL_FORM = { email: "", role: "EDITOR" as OrganizationRole };

export default function InviteMember({
  organizationId,
}: {
  organizationId: string;
}) {
  const invite = useAction();
  const [form, setForm] = useState(INITIAL_FORM);

  function openInvite() {
    setForm(INITIAL_FORM);
    invite.open();
  }

  return (
    <>
      <button
        type="button"
        onClick={openInvite}
        className="flex h-9 items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 text-sm font-medium text-white transition-colors hover:bg-blue-700"
      >
        <UserPlus className="size-4" />
        Invite
      </button>

      <ActionDialog
        dialog={invite}
        title="Invite member"
        submitLabel="Send invitation"
        onAction={async () => {
          const parsed = inviteMemberSchema.safeParse({ email: form.email });

          if (!parsed.success)
            return { success: false, message: parsed.error.issues[0].message };

          return handleInviteMember(organizationId, form.email, form.role);
        }}
      >
        <Input
          className={fieldClass}
          type="email"
          required
          maxLength={200}
          placeholder="Email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />
        <Select
          value={form.role}
          onValueChange={(value) =>
            setForm({ ...form, role: value as OrganizationRole })
          }
        >
          <SelectTrigger className="h-10! w-full rounded-lg border-border/70">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="EDITOR">Editor</SelectItem>
            <SelectItem value="ADMIN">Admin</SelectItem>
          </SelectContent>
        </Select>
      </ActionDialog>
    </>
  );
}
