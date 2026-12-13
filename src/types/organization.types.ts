import type { OrganizationRole } from "@/generated/prisma/enums";

export type ActionResult<T> =
  | { success: true; data: T }
  | { success: false; message: string };

export type OrganizationSummary = {
  id: string;
  name: string;
  description: string | null;
};

export type MyOrganization = {
  id: string;
  name: string;
  description: string | null;
  role: OrganizationRole;
  memberCount: number;
  formCount: number;
};

export type MembershipResult =
  | { success: true; userId: string; role: OrganizationRole }
  | { success: false; message: string };

export type OrganizationMemberItem = {
  userId: string;
  role: OrganizationRole;
  createdAt: Date;
  user: {
    name: string;
    email: string;
  };
};

export type GetMembersData = {
  members: OrganizationMemberItem[];
  myRole: OrganizationRole;
  myUserId: string;
};

export type OrganizationInvitationItem = {
  id: string;
  email: string;
  role: OrganizationRole;
  expiresAt: Date;
  createdAt: Date;
};
