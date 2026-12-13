import Link from "next/link";
import { ReactNode } from "react";
import type { OrganizationRole } from "@/generated/prisma/enums";
import { ROLE_STYLES } from "@/lib/organization";

type ListRowProps = {
  avatar: ReactNode;
  title: string;
  subtitle: string;
  role: OrganizationRole;
  meta?: ReactNode;
  action?: ReactNode;
  href?: string;
};

export default function ListRow({
  avatar,
  title,
  subtitle,
  role,
  meta,
  action,
  href,
}: ListRowProps) {
  const content = (
    <>
      {avatar}
      <div className="min-w-0">
        <p className="text-sm font-medium truncate">{title}</p>
        <p className="text-xs text-muted-foreground truncate">{subtitle}</p>
      </div>
    </>
  );
  return (
    <li className="p-4 hover:bg-accent">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 md:grid-cols-[minmax(0,1fr)_auto_auto] lg:grid-cols-[minmax(0,1fr)_6rem_10rem_2.5rem] lg:gap-6">
        {href ? (
          <Link href={href} className="flex min-w-0 items-center gap-4">
            {content}
          </Link>
        ) : (
          <div className="flex min-w-0 items-center gap-4">{content}</div>
        )}

        <div className="hidden md:flex items-center justify-start">
          <RoleBadge role={role} />
        </div>

        <div className="hidden lg:block text-xs text-muted-foreground whitespace-nowrap">
          {meta}
        </div>

        <div className="flex items-center justify-end gap-3">
          <span className="md:hidden">
            <RoleBadge role={role} />
          </span>
          {action}
        </div>
      </div>
    </li>
  );
}

function RoleBadge({ role }: { role: OrganizationRole }) {
  const { label, dot } = ROLE_STYLES[role];
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap">
      <span className={`size-2 shrink-0 rounded-full ${dot}`} />
      {label}
    </span>
  );
}
