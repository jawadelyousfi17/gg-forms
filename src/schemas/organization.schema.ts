import { z } from "zod";

export const organizationSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(48, "Name must be at most 48 characters"),
  description: z
    .string()
    .trim()
    .max(140, "Description must be at most 140 characters")
    .optional(),
});

export type OrganizationInput = z.infer<typeof organizationSchema>;

export const inviteMemberSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(5, "Email must be at least 5 characters")
    .max(200, "Email must be at most 200 characters")
    .email("Please enter a valid email"),
});
