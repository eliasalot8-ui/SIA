"use server";

import { checkoutSchema } from "@/lib/validation/checkout";
import { createClient } from "@/lib/supabase/server";
import type { Order, OrderItem } from "@/lib/types/database.types";

export interface CheckoutPayload {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  deliveryMethod: "shipping" | "pickup";
  province?: string;
  city?: string;
  postalCode?: string;
  address?: string;
  addressNumber?: string;
  addressExtra?: string;
  notes?: string;
  items: { productId: string; quantity: number }[];
}

export type CheckoutResult =
  | { ok: true; order: Order; items: OrderItem[] }
  | { ok: false; message: string; fieldErrors?: Record<string, string> };

export async function submitOrder(payload: CheckoutPayload): Promise<CheckoutResult> {
  const parsed = checkoutSchema.safeParse(payload);

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      fieldErrors[String(issue.path[0])] = issue.message;
    }
    return { ok: false, message: "Revisá los datos del formulario.", fieldErrors };
  }

  if (!payload.items || payload.items.length === 0) {
    return { ok: false, message: "Tu carrito está vacío." };
  }

  const supabase = await createClient();

  const { data, error } = await supabase.rpc("place_order", {
    p_customer_first_name: parsed.data.firstName,
    p_customer_last_name: parsed.data.lastName,
    p_customer_email: parsed.data.email,
    p_customer_phone: parsed.data.phone,
    p_delivery_method: parsed.data.deliveryMethod,
    p_province: parsed.data.province || null,
    p_city: parsed.data.city || null,
    p_postal_code: parsed.data.postalCode || null,
    p_address: parsed.data.address || null,
    p_address_number: parsed.data.addressNumber || null,
    p_address_extra: parsed.data.addressExtra || null,
    p_notes: parsed.data.notes || null,
    p_items: payload.items.map((i) => ({ product_id: i.productId, quantity: i.quantity })),
  });

  if (error) {
    return { ok: false, message: error.message || "No pudimos generar tu pedido. Probá de nuevo." };
  }

  const result = data as unknown as { order: Order; items: OrderItem[] };
  return { ok: true, order: result.order, items: result.items };
}
