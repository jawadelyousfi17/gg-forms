import FormNotFound from "@/components/forms/FormNotFound";
import FormStopped from "@/components/forms/FormStopped";
import SubmitForm from "@/components/forms/SubmitForm";
import { FormLookDisplay } from "@/components/forms/edit-form/FormLook";
import { getFormById, getMyRole } from "@/server/actions/form.actions";

export default async function SubmitFormPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ preview?: string }>;
}) {
  const { id } = await params;
  const { preview } = await searchParams;

  const form = await getFormById(id, false);
  if (!form) return <FormNotFound />;

  const isMember = (await getMyRole(form.organizationId)) !== null;
  if (!preview || !isMember) {
    if (form.status == "DRAFT") return <FormNotFound />;
    if (form.status == "CLOSED") return <FormStopped title={form.title} />;
  }

  return (
    <div>
      <FormLookDisplay cover={form.cover} icon={form.icon} />
      <div className="mx-auto max-w-2xl px-4 py-10">
        <SubmitForm form={form} />
      </div>
    </div>
  );
}
