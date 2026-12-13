import { getCurrentUserId } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ActionResult } from "@/types/organization.types";
import { OrganizationRole } from "@/generated/prisma/enums";

export async function requireAdmin(organizationId: string): Promise<ActionResult<{ userId: string }>> {
  const userId = await getCurrentUserId();
  if (!userId) return { success: false, message: "Not authenticated" };

  const membership = await prisma.orgMember.findUnique({
    where: { userId_organizationId: { userId, organizationId } },
    select: { role: true },
  });

  if (!membership || membership.role !== "ADMIN") {
    return { success: false, message: "Not allowed" };
  }

  return { success: true, data: { userId }  };
}

export async function getOrgRole(organizationId: string): Promise<OrganizationRole | null> {
  const userId = await getCurrentUserId();
  if (!userId) return null;

  const membership = await prisma.orgMember.findUnique({
    where: { userId_organizationId: { userId, organizationId } },
    select: { role: true },
  });

  if (membership?.role === "ADMIN") return "ADMIN";
  if (membership?.role === "EDITOR") return "EDITOR";

  return null;
}
