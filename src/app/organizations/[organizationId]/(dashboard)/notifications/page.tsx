import { Check, CheckCheck } from "@/components/icons";
import { cn } from "@/lib/utils";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId, isOrganizationMember } from "@/lib/auth";
import { formatSubmittedAt } from "@/components/analytics/DashboardActivityTables";
import Link from "next/link";
import {
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from "@/server/actions/notification.actions";
import { redirect } from "next/navigation";

export default async function NotificationsPage({
  params,
}: {
  params: Promise<{ organizationId: string }>;
}) {
  const { organizationId } = await params;

  const userId = await getCurrentUserId();
  if (!userId) redirect("/login");

  const isMember = await isOrganizationMember(userId, organizationId);
  if (!isMember) redirect("/organizations?all=1");

  const notifications = await prisma.notification.findMany({
    where: { userId, organizationId },
    orderBy: { createdAt: "desc" },
  });
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8 pb-12">
      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-col">
          <h1 className="text-2xl font-semibold tracking-tight">
            Notifications
          </h1>
          <span className="text-sm text-muted-foreground">
            {unreadCount > 0 ? `${unreadCount} unread` : "All read"}
          </span>
        </div>
        {unreadCount > 0 && (
          <form action={markAllNotificationsAsRead}>
            <input type="hidden" name="organizationId" value={organizationId} />
            <button
              type="submit"
              className="flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-foreground transition-colors hover:bg-slate-50 dark:hover:bg-white/[0.04]"
            >
              <CheckCheck className="size-4 text-muted-foreground" />
              Mark all read
            </button>
          </form>
        )}
      </div>

      {notifications.length === 0 ? (
        <p className="py-16 text-center text-sm text-muted-foreground">
          Nothing here yet.
        </p>
      ) : (
        <ul className="-mx-3 flex flex-col gap-2">
          {notifications.map((n) => (
            <li
              key={n.id}
              className={cn(
                "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors",
                n.isRead
                  ? "bg-transparent hover:bg-slate-50 dark:hover:bg-white/[0.03]"
                  : "bg-slate-50 hover:bg-slate-100/80 dark:bg-white/[0.03] dark:hover:bg-white/[0.06]",
              )}
            >
              <span
                className={cn(
                  "size-2 shrink-0 rounded-full",
                  n.isRead ? "bg-transparent" : "bg-blue-600",
                )}
              />
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                {n.href ? (
                  <Link
                    href={n.href}
                    className={cn(
                      "truncate text-[15px] outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-2 focus-visible:after:ring-ring",
                      n.isRead ? "font-medium text-muted-foreground" : "font-semibold",
                    )}
                  >
                    {n.title}
                  </Link>
                ) : (
                  <span
                    className={cn(
                      "truncate text-[15px]",
                      n.isRead ? "font-medium text-muted-foreground" : "font-semibold",
                    )}
                  >
                    {n.title}
                  </span>
                )}
                <span className="truncate text-sm text-muted-foreground">
                  {n.message}
                </span>
              </div>
              <time className="shrink-0 text-sm text-muted-foreground tabular-nums">
                {formatSubmittedAt(n.createdAt)}
              </time>
              <div className="relative z-10 flex w-9 shrink-0 justify-end">
                {!n.isRead && (
                  <form action={markNotificationAsRead}>
                    <input type="hidden" name="notificationId" value={n.id} />
                    <input type="hidden" name="organizationId" value={organizationId} />
                    <button
                      type="submit"
                      aria-label="Mark as read"
                      title="Mark as read"
                      className="flex size-9 items-center justify-center rounded-lg text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 hover:bg-background hover:text-foreground focus-visible:opacity-100"
                    >
                      <Check className="size-[18px]" />
                    </button>
                  </form>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
