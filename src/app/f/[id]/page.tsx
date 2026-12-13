import FormNotFound from "@/components/forms/FormNotFound";
import FormStopped from "@/components/forms/FormStopped";
import SubmitForm from "@/components/forms/SubmitForm";
import { FormLookDisplay } from "@/components/forms/edit-form/FormLook";
import { getFormById, getMyRole } from "@/server/actions/form.actions";
import { parseStyle, SIZES, WIDTHS } from "@/lib/formStyle";
import { formLook } from "@/lib/formFonts";
import { cn } from "cn";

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

  const style = parseStyle(form.style);
  const look = formLook(style);
  return (
    <div className={cn("min-h-svh", look.className)} style={look.style}>
      <FormLookDisplay cover={form.cover} icon={form.icon} />
      <div
        className={cn("mx-auto px-4 py-10", WIDTHS[style.width])}
        style={{ zoom: SIZES[style.size] }}
      >
        <SubmitForm
          form={form}
          oneAtATime={style.layout === "focus"}
          center={style.align === "center"}
          submitText={style.submitText}
        />
      </div>
    </div>
  );
}
