import type { FormItem, FormsStatusWithAll } from "@/types/forms.types";
import FormsList from "@/components/forms/FormList";
import { getFormsByOrg, getMyRole } from "@/server/actions/form.actions";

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
  const [forms, role]: [FormItem[], Awaited<ReturnType<typeof getMyRole>>] =
    await Promise.all([
      getFormsByOrg({
        page: Number(page) || 1,
        date: date || "desc",
        orgId: organizationId,
        status: (status || "ALL") as FormsStatusWithAll,
        q: q || "",
      }),
      getMyRole(organizationId),
    ]);
  return (
    <FormsList forms={forms} orgId={organizationId} isAdmin={role === "ADMIN"} />
  );
}
