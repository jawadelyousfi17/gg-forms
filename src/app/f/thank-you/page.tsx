import { ThankYou } from "@/components/forms/responses/ThankYouPage";

export default async function ThankYouPage({
  searchParams,
}: {
  searchParams: Promise<{ formId?: string, preview? : string }>;
}) {
  const { formId, preview } = await searchParams;

  return <ThankYou formId={formId} preview={preview} />;
}
