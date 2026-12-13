"use server";

import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { sendAccountDeletedEmail, sendDataExportEmail } from "@/lib/email";
import type { ActionResult } from "@/types/organization.types";
import {
  deleteAccountSchema,
  UpdateNameInput,
  updateNameSchema,
} from "@/schemas/account.schema";
import { getCurrentUser, getCurrentUserId } from "@/lib/auth";

export async function handleExportMyData(): Promise<ActionResult<string>> {
  try {
    const userId = await getCurrentUserId();
    if (!userId) return { success: false, message: "Not authenticated" };

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        name: true,
        email: true,
        emailVerifiedAt: true,
        createdAt: true,
        accounts: {
          select: { provider: true, providerAccountId: true, createdAt: true },
        },
        memberships: {
          select: { role: true, organization: { select: { name: true } } },
        },
        forms: {
          select: { title: true, status: true, createdAt: true },
        },
        notifications: {
          select: { title: true, message: true, createdAt: true },
        },
      },
    });

    if (!user) return { success: false, message: "User not found" };

    const invitations = await prisma.organizationInvitation.findMany({
      where: { email: user.email },
      select: {
        role: true,
        status: true,
        createdAt: true,
        expiresAt: true,
        organization: { select: { name: true } },
      },
    });

    await sendDataExportEmail(user.email);

    const myData = { ...user, invitations };
    return { success: true, data: JSON.stringify(myData, null, 2) };
  } catch (error) {
    console.error("handleExportMyData:", error);
    return { success: false, message: "Internal server error" };
  }
}
export async function handleGetAccount(): Promise<
  ActionResult<{ name: string; email: string }>
> {
  try {
    const userId = await getCurrentUserId();
    if (!userId) return { success: false, message: "Not authenticated" };

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { name: true, email: true },
    });

    if (!user) return { success: false, message: "User not found" };

    return { success: true, data: user };
  } catch (error) {
    console.error("handleGetAccount:", error);
    return { success: false, message: "Internal server error" };
  }
}

export async function handleUpdateName(
  input: UpdateNameInput,
): Promise<ActionResult<{ name: string }>> {
  try {
    const userId = await getCurrentUserId();
    if (!userId) return { success: false, message: "Not authenticated" };

    const parsed = updateNameSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, message: parsed.error.issues[0].message };
    }

    const user = await prisma.user.update({
      where: { id: userId },
      data: { name: parsed.data.name },
      select: { name: true },
    });

    return { success: true, data: { name: user.name } };
  } catch (error) {
    console.error("handleUpdateName:", error);
    return { success: false, message: "Internal server error" };
  }
}

export async function handleDeleteAccount(
  confirmationEmail: string,
): Promise<ActionResult<null>> {
  try {
    const user = await getCurrentUser();
    if (!user) return { success: false, message: "Not authenticated" };

    const parsed = deleteAccountSchema.safeParse({ confirmationEmail });
    if (!parsed.success) {
      return { success: false, message: parsed.error.issues[0].message };
    }

    if (user.email !== parsed.data.confirmationEmail)
      return { success: false, message: "Email confirmation does not match" };

    const userId = user.userId;
    let lastAdmin = false;

    await prisma.$transaction(
      async (tx) => {
        const adminOrgs = await tx.orgMember.findMany({
          where: { userId, role: "ADMIN" },
        });

        const orgsToDelete: string[] = [];

        for (const org of adminOrgs) {
          await tx.organization.update({
            where: { id: org.organizationId },
            data: { updatedAt: new Date() },
          });

          const admins = await tx.orgMember.count({
            where: { organizationId: org.organizationId, role: "ADMIN" },
          });
          const members = await tx.orgMember.count({
            where: { organizationId: org.organizationId },
          });

          if (admins === 1 && members > 1) {
            lastAdmin = true;
            return;
          }

          if (members === 1) {
            orgsToDelete.push(org.organizationId);
          }
        }

        await tx.organization.deleteMany({ where: { id: { in: orgsToDelete } } });
        await tx.organizationInvitation.deleteMany({ where: { email: user.email } });
        await tx.user.delete({ where: { id: userId } });
      },
      { timeout: 20000 },
    );

    if (lastAdmin) {
      return {
        success: false,
        message: "You are the last admin of an workspace. Make another member admin first.",
      };
    }
    const cookieStore = await cookies();
    cookieStore.delete("token");
    await sendAccountDeletedEmail(user.email);
  } catch (error) {
    console.error("handleDeleteAccount:", error);
    return { success: false, message: "Internal server error" };
  }

  redirect("/login");
}
