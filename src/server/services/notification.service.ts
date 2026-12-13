import "server-only";

import type { NotificationType } from "@/generated/prisma/enums";
import { prisma } from "@/lib/prisma";
import { sendEmail } from "@/lib/resend";

export type NotifyInput = {
  type: NotificationType;
  recipientUserIds?: string[];
  organizationId: string;
  title: string;
  message: string;
  href?: string;
  email?: {
    to: string;
    subject: string;
    html: string;
  };
};

export async function getRecipientUserIds(
  organizationId: string,
  except?: string,
) {
  const members = await prisma.orgMember.findMany({
    where: { organizationId },
    select: { userId: true },
  });

  return members
    .filter((member) => member.userId !== except)
    .map((member) => member.userId);
}

export async function Notify(input: NotifyInput) {
  let count = 0;

  if (input.recipientUserIds?.length) {
    const result = await prisma.notification.createMany({
      data: input.recipientUserIds.map((userId) => ({
        userId,
        organizationId: input.organizationId,
        type: input.type,
        title: input.title,
        message: input.message,
        href: input.href,
      })),
    });

    count = result.count;
  }

  if (input.email) {
    try {
      await sendEmail(input.email);
    } catch (error) {
      console.error("Could not send notification email:", error);
    }
  }

  return { count };
}
