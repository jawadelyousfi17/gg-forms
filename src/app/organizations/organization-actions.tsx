"use client";

import { fieldClass } from "@/components/layout/PageShell";

import { useState } from "react";
import { Pencil, Trash2 } from "@/components/icons";
import { Input } from "@/components/ui/input";
import {
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import RowMenu from "@/components/organization/row-menu";
import ActionDialog from "@/components/organization/action-dialog";
import { useAction } from "@/hooks/use-action";
import {
  handleUpdateOrganization,
  handleDeleteOrganization,
} from "@/server/actions/organization.actions";
import PermissionNotice from "@/components/organization/permission-notice";
import { organizationSchema } from "@/schemas/organization.schema";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type OrganizationActionsProps = {
  organizationId: string;
  name: string;
  description: string | null;
  canManage: boolean;
};

export default function OrganizationActions({
  organizationId,
  name,
  description,
  canManage,
}: OrganizationActionsProps) {
  const update = useAction();
  const remove = useAction();
  const [denied, setDenied] = useState(false);
  const [form, setForm] = useState({ name, description: description ?? "" });

  function openUpdate() {
    setForm({ name, description: description ?? "" });
    update.open();
  }

  function guard(action: () => void) {
    return () => {
      if (!canManage) {
        setDenied(true);
        return;
      }
      action();
    };
  }

  return (
    <>
      <RowMenu label="Workspace actions">
        <DropdownMenuItem onSelect={guard(openUpdate)}>
          <Pencil className="size-4" />
          Update
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onSelect={guard(remove.open)}>
          <Trash2 className="size-4" />
          Delete workspace
        </DropdownMenuItem>
      </RowMenu>

      {denied && (
        <PermissionNotice
          message="You need admin permissions to manage this workspace."
          onClose={() => setDenied(false)}
        />
      )}

      <ActionDialog
        dialog={update}
        title="Update workspace"
        description="Edit your workspace name and description."
        submitLabel="Save changes"
        onAction={async () => {
          const parsed = organizationSchema.safeParse(form);

          if (!parsed.success) {
            return { success: false, message: parsed.error.issues[0].message };
          }

          return handleUpdateOrganization(organizationId, form);
        }}
      >
        <div className="flex items-center justify-between">
          <Label htmlFor="org-edit-name" className="text-xs font-medium">
            Name
          </Label>

          <span className="text-xs text-muted-foreground">
            {form.name.length}/48
          </span>
        </div>

        <Input
          className={fieldClass}
          id="org-edit-name"
          required
          maxLength={48}
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />

        <div className="flex items-center justify-between">
          <Label htmlFor="org-edit-description" className="text-xs font-medium">
            Description
          </Label>

          <span className="text-xs text-muted-foreground">
            {form.description.length}/140
          </span>
        </div>

        <Textarea
          id="org-edit-description"
          rows={3}
          maxLength={140}
          className="resize-none"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
        />
      </ActionDialog>

      <ActionDialog
        dialog={remove}
        title="Delete workspace?"
        description={`Are you sure you want to delete ${name}? This action cannot be undone.`}
        submitLabel="Delete workspace"
        variant="destructive"
        onAction={() => handleDeleteOrganization(organizationId)}
      />
    </>
  );
}
