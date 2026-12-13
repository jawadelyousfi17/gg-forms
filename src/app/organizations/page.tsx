import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { LAST_ORG_COOKIE } from "@/lib/constants";
import { NavWorkspaces, Plus, Settings } from "@/components/icons";
import { handleGetMyOrganizations } from "@/server/actions/organization.actions";
import ErrorCard from "@/components/organization/error-card";
import OrganizationActions from "./organization-actions";
import LogoutButton from "@/components/auth/LogoutButton";
import { PageShell, PageTitle, btn } from "@/components/layout/PageShell";

export default async function OrganizationsPage({
  searchParams,
}: {
  searchParams: Promise<{ all?: string }>;
}) {
  const res = await handleGetMyOrganizations();

  // Go straight to the organization the user last worked in (or their only
  // one), unless they asked for the full list.
  const { all } = await searchParams;
  if (!all && res.success && res.data.length > 0) {
    const last = (await cookies()).get(LAST_ORG_COOKIE)?.value;
    const target =
      res.data.find((org) => org.id === last) ??
      (res.data.length === 1 ? res.data[0] : null);
    if (target) redirect(`/organizations/${target.id}/forms`);
  }

  const orgs = res.success ? res.data : [];

  return (
    <PageShell
      right={
        <>
          <Link href="/settings" className={btn.ghost}>
            <Settings className="size-4 text-muted-foreground" />
            Settings
          </Link>
          <LogoutButton />
        </>
      }
    >
      <PageTitle
        title="Workspaces"
        sub={`${orgs.length} ${orgs.length === 1 ? "workspace" : "workspaces"}`}
        action={
          <Link href="/organizations/new" className={btn.primary}>
            <Plus className="size-4" />
            New workspace
          </Link>
        }
      />

      {res.success ? (
        orgs.length === 0 ? (
          <p className="py-16 text-center text-sm text-muted-foreground">
            No workspaces yet.
          </p>
        ) : (
          <ul className="-mx-3 flex flex-col gap-2">
            {orgs.map((org) => (
              <li
                key={org.id}
                className="group relative flex items-center gap-3 rounded-xl bg-slate-50 px-3 py-2.5 transition-colors hover:bg-slate-100/80 dark:bg-white/[0.03] dark:hover:bg-white/[0.06]"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white">
                  <NavWorkspaces className="size-[18px]" />
                </span>
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <Link
                    href={`/organizations/${org.id}/forms`}
                    className="truncate text-[15px] font-semibold outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-2 focus-visible:after:ring-ring"
                  >
                    {org.name}
                  </Link>
                  <span className="truncate text-sm text-muted-foreground">
                    {org.formCount} {org.formCount === 1 ? "form" : "forms"} ·{" "}
                    {org.memberCount}{" "}
                    {org.memberCount === 1 ? "member" : "members"}
                    {org.role === "ADMIN" && " · Admin"}
                  </span>
                </div>
                <div className="relative z-10 flex w-9 shrink-0 justify-end">
                  <OrganizationActions
                    organizationId={org.id}
                    name={org.name}
                    description={org.description}
                    canManage={org.role === "ADMIN"}
                  />
                </div>
              </li>
            ))}
          </ul>
        )
      ) : (
        <ErrorCard message={res.message} />
      )}
    </PageShell>
  );
}
