"use client";

import ActionDialog from "@/components/organization/action-dialog";
import { useAction } from "@/hooks/use-action";
import { handleRevokeInvitation } from "@/server/actions/invitation.actions";

type RevokeInvitationButtonProps = {
  organizationId: string;
  invitationId: string;
  email: string;
};

export default function RevokeInvitationButton({
  organizationId,
  invitationId,
  email,
}: RevokeInvitationButtonProps) {
  const revoke = useAction();

  return (
    <>
      <button
        type="button"
        onClick={revoke.open}
        className="h-8 rounded-lg px-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-red-50 hover:text-red-600"
      >
        Revoke
      </button>

      <ActionDialog
        dialog={revoke}
        title="Revoke invitation?"
        description={`The invitation sent to ${email} will no longer be valid.`}
        submitLabel="Revoke"
        variant="destructive"
        onAction={() => handleRevokeInvitation(organizationId, invitationId)}
      />
    </>
  );
}
