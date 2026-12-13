import { type ReactNode } from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { getCurrentUser } from "@/lib/auth";
import { handleGetMyOrganizations } from "@/server/actions/organization.actions";
import { getRecentFormsForOrganization } from "@/server/actions/form.actions";
import { prisma } from "@/lib/prisma";

export default async function DashboardLayout({
  params,
  children,
}: {
  params: Promise<{ organizationId: string }>;
  children: ReactNode;
}) {
  const { organizationId } = await params;

  const user = await getCurrentUser();
  const organizationsResult = await handleGetMyOrganizations();

  if (!user) {
    redirect("/login");
  }

  if (!organizationsResult.success) {
    redirect("/organizations?all=1");
  }

  const organizations = organizationsResult.data.map((organization) => ({
    id: organization.id,
    name: organization.name,
    role: organization.role,
  }));

  const activeOrganization = organizations.find(
    (organization) => organization.id === organizationId,
  );

  if (!activeOrganization) {
    redirect("/organizations?all=1");
  }

    const notifications = await prisma.notification.findMany({
        where: { userId: user.userId, organizationId },
        orderBy: { createdAt: "desc" },
    });
    const unreadCount = notifications.filter((n) => !n.isRead).length;

  const recentForms = await getRecentFormsForOrganization(organizationId);

  return (
    <AppShell
      user={{
        id: user.userId,
        name: user.username ?? user.email.split("@")[0],
        email: user.email,
      }}
      organizations={organizations}
      activeOrganization={activeOrganization}
      unreadNotificationsCount={unreadCount}
      recentForms={recentForms}
    >
      {children}
    </AppShell>
  );
}
