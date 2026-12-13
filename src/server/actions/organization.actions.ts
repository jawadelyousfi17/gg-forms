"use server";

import { prisma } from "@/lib/prisma";
import { organizationSchema } from "@/schemas/organization.schema";
import type { OrganizationInput } from "@/schemas/organization.schema";
import { getCurrentUser, getCurrentUserId } from "@/lib/auth";
import { requireAdmin } from "@/lib/permissions";
import type { OrganizationRole } from "@/generated/prisma/enums";

import {
  OrganizationSummary,
  MyOrganization,
  ActionResult,
  MembershipResult,
  GetMembersData,
} from "@/types/organization.types";
import { getRecipientUserIds, Notify } from "../services/notification.service";

export async function handleCreateOrganization(
  input: OrganizationInput,
): Promise<ActionResult<OrganizationSummary>> {
  try {
    const userId = await getCurrentUserId();
    if (!userId) return { success: false, message: "Not authenticated" };

    const parsed = organizationSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, message: parsed.error.issues[0].message };
    }

    const organization = await prisma.$transaction(async (tx) => {
      const org = await tx.organization.create({
        data: {
          name: parsed.data.name,
          description: parsed.data.description || null,
        },
        select: { id: true, name: true, description: true },
      });

      await tx.orgMember.create({
        data: { userId, organizationId: org.id, role: "ADMIN" },
      });

      return org;
    });

    return {
      success: true,
      data: organization,
    };
  } catch (error) {
    console.error("handleCreateOrganization:", error);
    return { success: false, message: "Internal server error" };
  }
}

export async function handleUpdateOrganization(
  organizationId: string,
  input: OrganizationInput,
): Promise<ActionResult<OrganizationSummary>> {
  try {
    const access = await requireAdmin(organizationId);
    if (!access.success) return { success: false, message: access.message };

    const parsed = organizationSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, message: parsed.error.issues[0].message };
    }

    const organization = await prisma.organization.update({
      where: { id: organizationId },
      data: {
        name: parsed.data.name,
        description: parsed.data.description || null,
      },
      select: { id: true, name: true, description: true },
    });

    try {
      const recipientUserIds = await getRecipientUserIds(
        organizationId,
        access.data.userId,
      );
      await Notify({
        type: "ORGANIZATION_UPDATED",
        organizationId,
        recipientUserIds,
        title: "Workspace updated",
        message: "The workspace details were updated.",
        href: `/organizations/${organizationId}/forms`,
      });
    } catch (error) {
      console.error(
        "Could not create workspace update notifications:",
        error,
      );
    }

    return {
      success: true,
      data: organization,
    };
  } catch (error) {
    console.error("handleUpdateOrganization:", error);
    return { success: false, message: "Internal server error" };
  }
}

export async function handleDeleteOrganization(
  organizationId: string,
): Promise<ActionResult<null>> {
  try {
    const access = await requireAdmin(organizationId);
    if (!access.success) return { success: false, message: access.message };

    await prisma.organization.delete({ where: { id: organizationId } });

    return { success: true, data: null };
  } catch (error) {
    console.error("handleDeleteOrganization:", error);
    return { success: false, message: "Internal server error" };
  }
}

export async function handleGetMyOrganizations(): Promise<
  ActionResult<MyOrganization[]>
> {
  try {
    const userId = await getCurrentUserId();
    if (!userId) return { success: false, message: "Not authenticated" };

    const memberships = await prisma.orgMember.findMany({
      where: { userId },
      select: {
        role: true,
        organization: {
          select: {
            id: true,
            name: true,
            description: true,
            _count: { select: { members: true, forms: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const organizations = memberships.map((m) => ({
      id: m.organization.id,
      name: m.organization.name,
      description: m.organization.description,
      role: m.role,
      memberCount: m.organization._count.members,
      formCount: m.organization._count.forms,
    }));

    return { success: true, data: organizations };
  } catch (error) {
    console.error("handleGetMyOrganizations:", error);
    return { success: false, message: "Internal server error" };
  }
}

async function getMembership(
  organizationId: string,
): Promise<MembershipResult> {
  const userId = await getCurrentUserId();
  if (!userId) return { success: false, message: "Not authenticated" };

  if (typeof organizationId !== "string" || !organizationId) {
    return { success: false, message: "Invalid workspace" };
  }

  const membership = await prisma.orgMember.findUnique({
    where: { userId_organizationId: { userId, organizationId } },
    select: { role: true },
  });

  if (!membership) return { success: false, message: "Not allowed" };

  return { success: true, userId, role: membership.role };
}

export async function getMembers(
  organizationId: string,
): Promise<ActionResult<GetMembersData>> {
  try {
    const membership = await getMembership(organizationId);
    if (!membership.success)
      return { success: false, message: membership.message };

    const organization = await prisma.organization.findUnique({
      where: { id: organizationId },
      select: { id: true },
    });

    if (!organization) {
      return { success: false, message: "Workspace not found" };
    }

    const members = await prisma.orgMember.findMany({
      where: { organizationId },
      select: {
        userId: true,
        role: true,
        createdAt: true,
        user: { select: { name: true, email: true } },
      },
      orderBy: { createdAt: "asc" },
    });

    return {
      success: true,
      data: {
        members,
        myRole: membership.role,
        myUserId: membership.userId,
      },
    };
  } catch (error) {
    console.error("getMembers:", error);
    return { success: false, message: "Internal server error" };
  }
}

export async function handleRemoveMember(
  organizationId: string,
  memberUserId: string,
): Promise<ActionResult<null>> {
  try {
    const access = await requireAdmin(organizationId);
    if (!access.success) return { success: false, message: access.message };

    const result = await prisma.$transaction(async (tx) => {
      await tx.organization.update({
        where: { id: organizationId },
        data: { updatedAt: new Date() },
      });

      const target = await tx.orgMember.findUnique({
        where: {
          userId_organizationId: { userId: memberUserId, organizationId },
        },
        select: { role: true, user: { select: { name: true } } },
      });
      if (!target)
        return { success: false as const, message: "Member not found" };

      if (target.role === "ADMIN") {
        const adminCount = await tx.orgMember.count({
          where: { organizationId, role: "ADMIN" },
        });
        if (adminCount <= 1) {
          return {
            success: false as const,
            message: "Cannot remove the last admin",
          };
        }
      }

      await tx.orgMember.delete({
        where: {
          userId_organizationId: { userId: memberUserId, organizationId },
        },
      });

      return { success: true as const, removedUserName: target.user.name };
    });

    if (!result.success) return { success: false, message: result.message };

    try {
      const recipientUserIds = await getRecipientUserIds(
        organizationId,
        access.data.userId,
      );
      await Notify({
        type: "MEMBER_REMOVED",
        organizationId,
        recipientUserIds,
        title: "Member removed",
        message: `${result.removedUserName} was removed from the workspace.`,
        href: `/organizations/${organizationId}/members`,
      });
    } catch (error) {
      console.error("Could not create member removal notifications:", error);
    }

    return { success: true, data: null };
  } catch (error) {
    console.error("handleRemoveMember:", error);
    return { success: false, message: "Internal server error" };
  }
}

export async function handleChangeMemberRole(
  organizationId: string,
  memberUserId: string,
  role: OrganizationRole,
): Promise<ActionResult<null>> {
  try {
    const access = await requireAdmin(organizationId);
    if (!access.success) return { success: false, message: access.message };

    if (role !== "ADMIN" && role !== "EDITOR") {
      return { success: false, message: "Invalid role" };
    }

    const result = await prisma.$transaction(async (tx) => {
      await tx.organization.update({
        where: { id: organizationId },
        data: { updatedAt: new Date() },
      });

      const target = await tx.orgMember.findUnique({
        where: {
          userId_organizationId: { userId: memberUserId, organizationId },
        },
        select: {
          role: true,
          user: { select: { email: true } },
        },
      });
      if (!target)
        return { success: false as const, message: "Member not found" };

      if (target.role === "ADMIN" && role === "EDITOR") {
        const adminCount = await tx.orgMember.count({
          where: { organizationId, role: "ADMIN" },
        });
        if (adminCount <= 1) {
          return {
            success: false as const,
            message: "Cannot demote the last admin",
          };
        }
      }

      await tx.orgMember.update({
        where: {
          userId_organizationId: { userId: memberUserId, organizationId },
        },
        data: { role },
      });

      return { success: true as const, email: target.user.email };
    });

    if (!result.success) return { success: false, message: result.message };

    await Notify({
      type: "MEMBER_ROLE_CHANGED",
      organizationId,
      recipientUserIds: [memberUserId],
      title: "Your role was updated",
      message: `Your role is now ${role === "ADMIN" ? "Admin" : "Editor"}.`,
      href: `/organizations/${organizationId}/members`,
      email: {
        to: result.email,
        subject: "Your workspace role was updated",
        html: `<p>Your role is now ${role === "ADMIN" ? "Admin" : "Editor"}.</p>`,
      },
    });

    return { success: true, data: null };
  } catch (error) {
    console.error("handleChangeMemberRole:", error);
    return { success: false, message: "Internal server error" };
  }
}

export async function handleLeaveOrganization(
  organizationId: string,
): Promise<ActionResult<null>> {
  try {
    const user = await getCurrentUser();
    if (!user) return { success: false, message: "Not authenticated" };
    const userId = user.userId;

    if (!organizationId) {
      return { success: false, message: "Invalid workspace" };
    }

    const result = await prisma.$transaction(async (tx) => {
      await tx.organization.update({
        where: { id: organizationId },
        data: { updatedAt: new Date() },
      });

      const membership = await tx.orgMember.findUnique({
        where: { userId_organizationId: { userId, organizationId } },
        select: { role: true },
      });
      if (!membership) {
        return {
          success: false as const,
          message: "You are not a member of this workspace",
        };
      }

      if (membership.role === "ADMIN") {
        const adminCount = await tx.orgMember.count({
          where: { organizationId, role: "ADMIN" },
        });
        if (adminCount <= 1) {
          return {
            success: false as const,
            message:
              "You are the last admin. Assign another admin before leaving.",
          };
        }
      }

      await tx.orgMember.delete({
        where: { userId_organizationId: { userId, organizationId } },
      });

      return { success: true as const, data: null };
    });

    if (!result.success) return { success: false, message: result.message };

    try {
      const recipientUserIds = await getRecipientUserIds(
        organizationId,
        userId,
      );

      await Notify({
        type: "MEMBER_REMOVED",
        organizationId,
        recipientUserIds,
        title: "Member left",
        message: `${user.username ?? user.email} left the workspace.`,
        href: `/organizations/${organizationId}/members`,
      });
    } catch (error) {
      console.error("Could not create member left notification:", error);
    }

    return { success: true, data: null };
  } catch (error) {
    console.error("handleLeaveOrganization:", error);
    return { success: false, message: "Internal server error" };
  }
}
