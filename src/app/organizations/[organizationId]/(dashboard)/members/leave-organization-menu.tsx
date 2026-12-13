"use client";

import { LogOut } from "@/components/icons";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import RowMenu from "@/components/organization/row-menu";
import ActionDialog from "@/components/organization/action-dialog";
import { useAction } from "@/hooks/use-action";
import { handleLeaveOrganization } from "@/server/actions/organization.actions";
import { useRouter } from "next/navigation";

type LeaveOrganizationMenuProps = {
  organizationId: string;
};

export default function LeaveOrganizationMenu({
  organizationId,
}: LeaveOrganizationMenuProps) {
  const leave = useAction();
  const router = useRouter();

  return (
    <>
      <RowMenu label="Your membership">
        <DropdownMenuItem variant="destructive" onSelect={leave.open}>
          <LogOut className="size-4" />
          Leave workspace
        </DropdownMenuItem>
      </RowMenu>

      <ActionDialog
        dialog={leave}
        title="Leave workspace?"
        description="You will lose access to this workspace. An admin can invite you back."
        submitLabel="Leave workspace"
        variant="destructive"
        onAction={async () => {
          const res = await handleLeaveOrganization(organizationId);

          if (res.success) router.push("/organizations?all=1");

          return res;
        }}
      />
    </>
  );
}
