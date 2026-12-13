import ErrorCard from "@/components/organization/error-card";
import { getInvitationPreview } from "@/server/actions/invitation.actions";
import { NavWorkspaces } from "@/components/icons";
import { PageShell } from "@/components/layout/PageShell";
import InvitationActions from "./invitation-actions";

export default async function InvitationPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const result = await getInvitationPreview(token);

  return (
    <PageShell width="max-w-md">
      {result.success ? (
        <div className="flex flex-col items-start gap-5 pt-[6vh]">
          <span className="flex size-12 items-center justify-center rounded-full bg-blue-600 text-white">
            <NavWorkspaces className="size-6" />
          </span>
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl font-semibold tracking-tight">
              Join {result.data.organizationName}
            </h1>
            <span className="text-sm text-muted-foreground">
              As {result.data.role === "ADMIN" ? "Admin" : "Editor"}
            </span>
          </div>
          <InvitationActions
            token={token}
            organizationId={result.data.organizationId}
          />
        </div>
      ) : (
        <ErrorCard message={result.message} />
      )}
    </PageShell>
  );
}
