import type { OrganizationRole } from "@/generated/prisma/enums";

export const ROLE_STYLES: Record<
  OrganizationRole,
  { label: string; dot: string }
> = {
  ADMIN: { label: "Admin", dot: "bg-primary" },
  EDITOR: { label: "Editor", dot: "bg-muted-foreground" },
};
