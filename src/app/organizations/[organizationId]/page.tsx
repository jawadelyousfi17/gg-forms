import { redirect } from "next/navigation";

export default async function OrganizationPage({
  params,
}: PageProps<"/organizations/[organizationId]">) {
  const { organizationId } = await params;

  redirect(`/organizations/${organizationId}/forms`);
}