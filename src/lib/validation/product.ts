import { z } from "zod";

export const productSchema = z.object({
  name: z.string().trim().min(2, "Ingresá un nombre").max(160),
  slug: z
    .string()
    .trim()
    .min(2, "Ingresá un slug")
    .max(180)
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "El slug sólo puede tener minúsculas, números y guiones"),
  description: z.string().trim().max(4000).optional().or(z.literal("")),
  price: z.coerce.number().min(0, "El precio no puede ser negativo"),
  compareAtPrice: z.coerce.number().min(0).optional().nullable(),
  stock: z.coerce.number().int().min(0, "El stock no puede ser negativo"),
  categoryId: z.string().uuid().optional().or(z.literal("")),
  brandId: z.string().uuid().optional().or(z.literal("")),
  imageUrl: z.string().url().optional().or(z.literal("")),
  featured: z.coerce.boolean().optional(),
  onSale: z.coerce.boolean().optional(),
  active: z.coerce.boolean().optional(),
  galleryUrls: z.array(z.string().url()).optional(),
});

export type ProductFormValues = z.infer<typeof productSchema>;
