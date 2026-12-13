import { getFormResponses, getMyRole } from "@/server/actions/form.actions";
import FormsSubClientPage from "./_client/clientPage";
import { prisma } from "@/lib/prisma";
import FormNotFound from "@/components/forms/FormNotFound";

const page = async ({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string | null; id: string }>;
  searchParams: Promise<{ date: string | null }>;
}) => {
  const { organizationId, id } = await params;
  const { date } = await searchParams;
  if (!organizationId || !id) return <FormNotFound />;

  const [result, insight, role] = await Promise.all([
    getFormResponses(id, date ?? "desc"),
    prisma.insights.findUnique({
      where: {
        formId: id,
      },
    }),
    getMyRole(organizationId),
  ]);

  if (!result || result.organizationId !== organizationId)
    return <FormNotFound />;

  const visits = insight?.visits ?? 0;

  return (
    <FormsSubClientPage
      visits={visits}
      form={result}
      canDelete={role === "ADMIN"}
    />
  );
};

export default page;
