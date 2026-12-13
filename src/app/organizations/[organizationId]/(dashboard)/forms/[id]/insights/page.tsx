import { getFormResponses } from "@/server/actions/form.actions";
import FormNotFound from "@/components/forms/FormNotFound";
import InsightsView from "@/components/forms/insights/InsightsView";

/** Charts per question: how often each option was picked, averages, trends. */
const page = async ({
  params,
}: {
  params: Promise<{ organizationId: string | null; id: string }>;
}) => {
  const { organizationId, id } = await params;
  if (!organizationId || !id) return <FormNotFound />;

  const form = await getFormResponses(id, "desc");
  if (!form || form.organizationId !== organizationId) return <FormNotFound />;

  return <InsightsView form={form} />;
};

export default page;
