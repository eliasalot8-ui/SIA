import { z } from "zod";

const slugField = z
  .string()
  .trim()
  .min(2, "Ingresá un slug")
  .max(120)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "El slug sólo puede tener minúsculas, números y guiones");

export const categorySchema = z.object({
  name: z.string().trim().min(2, "Ingresá un nombre").max(120),
  slug: slugField,
  description: z.string().trim().max(500).optional().or(z.literal("")),
  active: z.coerce.boolean().optional(),
});

export const brandSchema = z.object({
  name: z.string().trim().min(2, "Ingresá un nombre").max(120),
  slug: slugField,
  logoUrl: z.string().url().optional().or(z.literal("")),
  active: z.coerce.boolean().optional(),
});
