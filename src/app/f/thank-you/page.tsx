import { ThankYou } from "@/components/forms/responses/ThankYouPage";
import { prisma } from "@/lib/prisma";
import { accentColor, parseStyle } from "@/lib/formStyle";
import { formLook } from "@/lib/formFonts";
import { cn } from "cn";

export default async function ThankYouPage({
  searchParams,
}: {
  searchParams: Promise<{ formId?: string }>;
}) {
  const { formId } = await searchParams;

  // The form's look (font, colours, background), like its public page.
  const form = formId
    ? await prisma.form.findUnique({
        where: { id: formId },
        select: { style: true },
      })
    : null;
  const style = parseStyle(form?.style);
  const look = formLook(style);

  return (
    <div className={cn("min-h-svh", look.className)} style={look.style}>
      <ThankYou accent={accentColor(style.accent)} />
    </div>
  );
}
