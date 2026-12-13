import { getFormById } from "@/server/actions/form.actions";
import FormNotFound from "@/components/forms/FormNotFound";
import IntegrationsView from "@/components/integrations/IntegrationsView";

/** Integrations for one form. UI only for now. */
const page = async ({
  params,
}: {
  params: Promise<{ organizationId: string | null; id: string }>;
}) => {
  const { organizationId, id } = await params;
  if (!organizationId || !id) return <FormNotFound />;

  const form = await getFormById(id);
  if (!form || form.organizationId !== organizationId) return <FormNotFound />;

  return <IntegrationsView formTitle={form.title} />;
};

export default page;
