import { formatDistanceToNow } from "date-fns";
import { Mail } from "@/components/icons";
import ErrorCard from "@/components/organization/error-card";
import { initials } from "@/lib/format";
import { cn } from "cn";
import type { OrganizationRole } from "@/generated/prisma/enums";

import { getMembers } from "@/server/actions/organization.actions";
import { getOrganizationInvitations } from "@/server/actions/invitation.actions";
import InviteMember from "./invite-member";
import MemberActions from "./member-actions";
import RevokeInvitationButton from "./revoke-invitation-button";
import LeaveOrganizationMenu from "./leave-organization-menu";

const ROLE_LABEL: Record<OrganizationRole, string> = {
  ADMIN: "Admin",
  EDITOR: "Editor",
};

const since = (d: Date) =>
  formatDistanceToNow(d, { addSuffix: false }).replace("about ", "");

/** One person (or invitation): same card look as a form in the list. */
function Row({
  avatar,
  title,
  you,
  subtitle,
  role,
  meta,
  action,
}: {
  avatar: React.ReactNode;
  title: string;
  you?: boolean;
  subtitle: string;
  role: OrganizationRole;
  meta: string;
  action?: React.ReactNode;
}) {
  return (
    <li className="flex items-center gap-3 rounded-xl bg-slate-50 px-3 py-2.5 dark:bg-white/[0.03]">
      {avatar}
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex min-w-0 items-center gap-2">
          <span className="truncate text-[15px] font-semibold">{title}</span>
          {you && (
            <span className="rounded-md bg-blue-50 px-1.5 py-0.5 text-[11px] font-medium text-blue-700 dark:bg-blue-500/10 dark:text-blue-300">
              You
            </span>
          )}
        </span>
        <span className="truncate text-sm text-muted-foreground">
          {subtitle}
        </span>
      </div>
      <span
        className={cn(
          "hidden w-16 text-sm sm:block",
          role === "ADMIN" ? "font-medium text-foreground" : "text-muted-foreground",
        )}
      >
        {ROLE_LABEL[role]}
      </span>
      <span className="hidden w-20 text-right text-sm text-muted-foreground tabular-nums md:block">
        {meta}
      </span>
      <div className="flex w-9 shrink-0 justify-end">{action}</div>
    </li>
  );
}

const Avatar = ({ children, muted }: { children: React.ReactNode; muted?: boolean }) => (
  <span
    className={cn(
      "flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
      muted
        ? "bg-slate-200/70 text-muted-foreground dark:bg-white/10"
        : "bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300",
    )}
  >
    {children}
  </span>
);

export default async function MembersPage({
  params,
}: {
  params: Promise<{ organizationId: string }>;
}) {
  const { organizationId } = await params;

  const [membersRes, invitationsRes] = await Promise.all([
    getMembers(organizationId),
    getOrganizationInvitations(organizationId),
  ]);

  const canManage = membersRes.success && membersRes.data.myRole === "ADMIN";
  const invitations = invitationsRes.success ? invitationsRes.data : [];
  const members = membersRes.success ? membersRes.data.members : [];

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8 pb-12">
      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-col">
          <h1 className="text-2xl font-semibold tracking-tight">Members</h1>
          <span className="text-sm text-muted-foreground">
            {members.length} {members.length === 1 ? "member" : "members"}
          </span>
        </div>
        {canManage && <InviteMember organizationId={organizationId} />}
      </div>

      {membersRes.success ? (
        <>
          <ul className="-mx-3 flex flex-col gap-2">
            {members.map((member) => {
              const you = member.userId === membersRes.data.myUserId;
              return (
                <Row
                  key={member.userId}
                  avatar={<Avatar>{initials(member.user.name)}</Avatar>}
                  title={member.user.name}
                  you={you}
                  subtitle={member.user.email}
                  role={member.role}
                  meta={since(member.createdAt)}
                  action={
                    you ? (
                      <LeaveOrganizationMenu organizationId={organizationId} />
                    ) : canManage ? (
                      <MemberActions
                        organizationId={organizationId}
                        userId={member.userId}
                        name={member.user.name}
                        role={member.role}
                        canManage={canManage}
                      />
                    ) : null
                  }
                />
              );
            })}
          </ul>

          {canManage && invitations.length > 0 && (
            <section className="flex flex-col gap-3">
              <h2 className="flex items-center gap-2 text-sm font-semibold">
                Invited
                <span className="text-muted-foreground">{invitations.length}</span>
              </h2>
              <ul className="-mx-3 flex flex-col gap-2">
                {invitations.map((invitation) => (
                  <Row
                    key={invitation.id}
                    avatar={
                      <Avatar muted>
                        <Mail className="size-4" />
                      </Avatar>
                    }
                    title={invitation.email}
                    subtitle={`Expires in ${since(invitation.expiresAt)}`}
                    role={invitation.role}
                    meta=""
                    action={
                      <RevokeInvitationButton
                        organizationId={organizationId}
                        invitationId={invitation.id}
                        email={invitation.email}
                      />
                    }
                  />
                ))}
              </ul>
            </section>
          )}
        </>
      ) : (
        <ErrorCard message={membersRes.message} />
      )}
    </div>
  );
}
