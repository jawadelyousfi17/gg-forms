import { ActionResult } from "@/types/organization.types";
import { sendEmail } from "@/lib/resend";
import { OrganizationRole } from "@/generated/prisma/enums";

type InvitationEmailParams = {
  to: string;
  inviterName: string;
  organizationName: string;
  role: OrganizationRole;
  token: string;
};

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => {
    const replacements: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return replacements[character];
  });
}

function cleanSubject(value: string) {
  return value.replace(/[\r\n]+/g, " ").trim();
}

export async function sendInvitationEmail({
  to,
  inviterName,
  organizationName,
  role,
  token,
}: InvitationEmailParams): Promise<ActionResult<null>> {
  const inviteUrl = escapeHtml(
    `${process.env.NEXT_PUBLIC_URL}/invitations/${encodeURIComponent(token)}`,
  );

  return sendEmail({
    to,
    subject: cleanSubject(`Invitation to join ${organizationName}`),
    html: `
    <p>Hello,</p>
    <p>${escapeHtml(inviterName)} has invited you to join <strong>${escapeHtml(organizationName)}</strong> as ${escapeHtml(role)}.</p>
    <p><a href="${inviteUrl}">View invitation</a></p>
    <p>This invitation expires in 7 days.</p>
    <p>If you did not expect this invitation, you can ignore this email.</p>
  `,
  });
}

export async function sendDataExportEmail(to: string) {
  return sendEmail({
    to,
    subject: "Your data export",
    html: `
    <p>Hello,</p>
    <p>You just downloaded a copy of your personal data.</p>
    <p>If this was not you, contact us at amineouanni@gmail.com.</p>
  `,
  });
}

export async function sendAccountDeletedEmail(to: string) {
  return sendEmail({
    to,
    subject: "Your account was deleted",
    html: `
    <p>Hello,</p>
    <p>Your account and personal data have been deleted. However, copies of your personal data may remain in our backups for up to 10 days, after which they will be permanently deleted.</p>
    <p>If this was not you, contact us at amineouanni@gmail.com.</p>
  `,
  });
}
