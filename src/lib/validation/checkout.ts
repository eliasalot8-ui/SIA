import { z } from "zod";

export const checkoutSchema = z
  .object({
    firstName: z.string().trim().min(2, "Ingresá tu nombre").max(80),
    lastName: z.string().trim().min(2, "Ingresá tu apellido").max(80),
    phone: z
      .string()
      .trim()
      .min(6, "Ingresá un teléfono válido")
      .max(30)
      .regex(/^[0-9+\s()-]+$/, "El teléfono sólo puede tener números, espacios y + ( ) -"),
    email: z.string().trim().email("Ingresá un email válido"),
    deliveryMethod: z.enum(["shipping", "pickup"]),
    province: z.string().trim().max(80).optional().or(z.literal("")),
    city: z.string().trim().max(80).optional().or(z.literal("")),
    postalCode: z.string().trim().max(20).optional().or(z.literal("")),
    address: z.string().trim().max(160).optional().or(z.literal("")),
    addressNumber: z.string().trim().max(20).optional().or(z.literal("")),
    addressExtra: z.string().trim().max(200).optional().or(z.literal("")),
    notes: z.string().trim().max(500).optional().or(z.literal("")),
  })
  .superRefine((data, ctx) => {
    if (data.deliveryMethod !== "shipping") return;

    const required: { key: keyof typeof data; label: string }[] = [
      { key: "province", label: "provincia" },
      { key: "city", label: "localidad" },
      { key: "address", label: "dirección" },
      { key: "addressNumber", label: "número" },
    ];

    for (const { key, label } of required) {
      if (!data[key] || String(data[key]).trim().length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Ingresá ${label} para el envío`,
          path: [key],
        });
      }
    }
  });

export type CheckoutFormValues = z.infer<typeof checkoutSchema>;
