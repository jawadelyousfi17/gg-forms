import { z } from "zod";

export const updateNameSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(50, "Name must be at most 50 characters"),
});

export type UpdateNameInput = z.infer<typeof updateNameSchema>;

export const deleteAccountSchema = z.object({
  confirmationEmail: z.string().email("Invalid email address"),
});
