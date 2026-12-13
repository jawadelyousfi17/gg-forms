"use client";

import { ShieldCheck, UserMinus } from "@/components/icons";
import {
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import RowMenu from "@/components/organization/row-menu";
import ActionDialog from "@/components/organization/action-dialog";
import { useAction } from "@/hooks/use-action";
import { ROLE_STYLES } from "@/lib/organization";
import type { OrganizationRole } from "@/generated/prisma/enums";
import {
  handleChangeMemberRole,
  handleRemoveMember,
} from "@/server/actions/organization.actions";
import { useState } from "react";
import PermissionNotice from "@/components/organization/permission-notice";

type MemberActionsProps = {
  organizationId: string;
  userId: string;
  name: string;
  role: OrganizationRole;
  canManage: boolean;
};

export default function MemberActions({
  organizationId,
  userId,
  name,
  role,
  canManage,
}: MemberActionsProps) {
  const changeRole = useAction();
  const remove = useAction();
  const [denied, setDenied] = useState(false);

  const nextRole: OrganizationRole = role === "ADMIN" ? "EDITOR" : "ADMIN";
  const nextLabel = ROLE_STYLES[nextRole].label.toLowerCase();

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
      <RowMenu label="Member actions">
        <DropdownMenuItem onSelect={guard(changeRole.open)}>
          <ShieldCheck className="size-4" />
          Make {nextLabel}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onSelect={guard(remove.open)}>
          <UserMinus className="size-4" />
          Remove member
        </DropdownMenuItem>
      </RowMenu>

      {denied && (
        <PermissionNotice
          message="You need admin permissions to manage members."
          onClose={() => setDenied(false)}
        />
      )}

      <ActionDialog
        dialog={changeRole}
        title={`Make ${name} ${nextLabel}?`}
        description={`${name} will get ${nextLabel} permissions.`}
        submitLabel={`Make ${nextLabel}`}
        onAction={() =>
          handleChangeMemberRole(organizationId, userId, nextRole)
        }
      />

      <ActionDialog
        dialog={remove}
        title="Remove member?"
        description={`Remove ${name} from this workspace?`}
        submitLabel="Remove member"
        variant="destructive"
        onAction={() => handleRemoveMember(organizationId, userId)}
      />
    </>
  );
}
