import { getFormStats } from "@/server/actions/form.actions";
import FormNotFound from "@/components/forms/FormNotFound";
import StatsView from "@/components/forms/stats/StatsView";

/** Where visitors come from: countries, devices, OS, browsers, sites. */
const page = async ({
  params,
}: {
  params: Promise<{ organizationId: string | null; id: string }>;
}) => {
  const { organizationId, id } = await params;
  if (!organizationId || !id) return <FormNotFound />;

  const stats = await getFormStats(id);
  if (!stats || stats.organizationId !== organizationId) return <FormNotFound />;

  return <StatsView stats={stats} />;
};

export default page;
