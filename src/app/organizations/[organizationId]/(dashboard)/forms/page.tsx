import type { FormItem, FormsStatusWithAll } from "@/types/forms.types";
import FormsList from "@/components/forms/FormList";
import { getFormsByOrg, getMyRole } from "@/server/actions/form.actions";
import { prisma } from "@/lib/prisma";

export default async function FormsPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{
    status?: string;
    q?: string;
    page?: string;
    date?: string;
  }>;
}) {
  const { organizationId } = await params;
  const { status, q, page, date } = await searchParams;
  const [forms, role, org]: [
    FormItem[],
    Awaited<ReturnType<typeof getMyRole>>,
    { name: string } | null,
  ] = await Promise.all([
      getFormsByOrg({
        page: Number(page) || 1,
        date: date || "desc",
        orgId: organizationId,
        status: (status || "ALL") as FormsStatusWithAll,
        q: q || "",
      }),
      getMyRole(organizationId),
      // The layout has already checked membership.
      prisma.organization.findUnique({
        where: { id: organizationId },
        select: { name: true },
      }),
    ]);
  return (
    <FormsList
      forms={forms}
      orgId={organizationId}
      orgName={org?.name ?? "Forms"}
      isAdmin={role === "ADMIN"}
    />
  );
}
