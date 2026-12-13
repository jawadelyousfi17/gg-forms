import EditForm from "@/components/forms/EditForm";
import FormNotFound from "@/components/forms/FormNotFound";
import { getFormById, getMyRole } from "@/server/actions/form.actions";
import { redirect } from "next/navigation";

export default async function EditFormPage({
  params,
}: {
  params: Promise<{ organizationId: string; id: string }>;
}) {
  const { organizationId, id } = await params;

  if ((await getMyRole(organizationId)) !== "ADMIN")
    redirect(`/organizations/${organizationId}/forms/${id}/submissions`);

  const form = await getFormById(id);

  if (!form || form.organizationId !== organizationId) return <FormNotFound />;

  return <EditForm form={form} />;
}
