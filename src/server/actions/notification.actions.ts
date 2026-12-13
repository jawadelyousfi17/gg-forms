"use server";

import { getCurrentUserId, isOrganizationMember } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function markNotificationAsRead(formData: FormData) {
  const notificationId = formData.get("notificationId");
  const organizationId = formData.get("organizationId");
  const userId = await getCurrentUserId();

  if (
    typeof notificationId !== "string" ||
    typeof organizationId !== "string" ||
    !userId
  ) {
    return;
  }

  const isMember = await isOrganizationMember(userId, organizationId);
  if (!isMember) return;

  await prisma.notification.updateMany({
    where: { id: notificationId, userId, organizationId, isRead: false },
    data: { isRead: true },
  });

  revalidatePath(`/organizations/${organizationId}/notifications`);
}

export async function markAllNotificationsAsRead(formData: FormData) {
  const organizationId = formData.get("organizationId");
  const userId = await getCurrentUserId();

  if (typeof organizationId !== "string" || !userId) return;

  const isMember = await isOrganizationMember(userId, organizationId);
  if (!isMember) return;

  await prisma.notification.updateMany({
    where: { userId, organizationId, isRead: false },
    data: { isRead: true },
  });

  revalidatePath(`/organizations/${organizationId}/notifications`);
}
