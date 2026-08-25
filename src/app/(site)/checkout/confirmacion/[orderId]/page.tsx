"use client";

import { use, useEffect, useState } from "react";
import { CheckCircle2, MessageCircle, Package } from "lucide-react";
import { Container } from "@/components/ui/container";
import { LinkButton } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { CONFIRMATION_STORAGE_KEY } from "@/lib/orders/confirmation-storage";
import { formatDate, formatPrice } from "@/lib/utils/format";
import { buildWhatsAppUrl } from "@/lib/config/site";
import type { Order, OrderItem } from "@/lib/types/database.types";

const DELIVERY_LABEL: Record<Order["delivery_method"], string> = {
  pickup: "Retiro en el local",
  shipping: "Envío a domicilio",
};

export default function ConfirmacionPage({ params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = use(params);
  const [state, setState] = useState<
    { status: "loading" } | { status: "found"; order: Order; items: OrderItem[] } | { status: "not-found" }
  >({ status: "loading" });

  useEffect(() => {
    const cached = sessionStorage.getItem(CONFIRMATION_STORAGE_KEY(orderId));
    if (cached) {
      const parsed = JSON.parse(cached) as { order: Order; items: OrderItem[] };
      // sessionStorage sólo existe en el cliente: no se puede leer en
      // el render (rompería la hidratación), así que el efecto es la
      // forma correcta de sincronizar este estado, aunque sea síncrono.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setState({ status: "found", order: parsed.order, items: parsed.items });
      return;
    }

    // No hay copia local (ej. se refrescó la página): si el usuario está
    // logueado y el pedido le pertenece, RLS permite leerlo directo.
    const supabase = createClient();
    Promise.all([
      supabase.from("orders").select("*").eq("id", orderId).maybeSingle(),
      supabase.from("order_items").select("*").eq("order_id", orderId),
    ]).then(([orderRes, itemsRes]) => {
      if (orderRes.data) {
        setState({ status: "found", order: orderRes.data, items: itemsRes.data ?? [] });
      } else {
        setState({ status: "not-found" });
      }
    });
  }, [orderId]);

  if (state.status === "loading") {
    return (
      <Container className="py-16">
        <div className="mx-auto h-72 max-w-xl animate-pulse rounded-card bg-ink-50" />
      </Container>
    );
  }

  if (state.status === "not-found") {
    return (
      <Container className="flex flex-col items-center gap-4 py-24 text-center">
        <Package className="h-12 w-12 text-ink-300" />
        <h1 className="font-display text-2xl font-bold text-ink-900">
          No pudimos mostrar este pedido
        </h1>
        <p className="max-w-md text-ink-500">
          Si ya lo confirmaste, tu compra se generó igual. Guardá este número y contactanos por
          WhatsApp si necesitás el detalle: <strong>{orderId.slice(0, 8).toUpperCase()}</strong>
        </p>
        <LinkButton
          href={buildWhatsAppUrl(`Hola SIA Agro, quiero consultar sobre mi pedido ${orderId.slice(0, 8).toUpperCase()}.`)}
          target="_blank"
        >
          <MessageCircle className="h-4 w-4" />
          Consultar por WhatsApp
        </LinkButton>
      </Container>
    );
  }

  const { order, items } = state;

  return (
    <Container className="flex flex-col items-center gap-8 py-14 sm:py-20">
      <div className="flex flex-col items-center gap-3 text-center">
        <span className="rounded-full bg-emerald-100 p-3 text-emerald-600">
          <CheckCircle2 className="h-8 w-8" />
        </span>
        <h1 className="font-display text-3xl font-bold text-ink-900">¡Pedido confirmado!</h1>
        <p className="text-ink-500">
          Pedido N° <strong className="text-ink-900">#{order.order_number}</strong> ·{" "}
          {formatDate(order.created_at)}
        </p>
      </div>

      <div className="w-full max-w-2xl rounded-card border border-ink-100 bg-white p-6 sm:p-8">
        <div className="flex flex-col gap-3 divide-y divide-ink-100">
          {items.map((item) => (
            <div key={item.id} className="flex justify-between gap-3 pt-3 first:pt-0 text-sm">
              <span className="text-ink-600">
                {item.product_name} <span className="text-ink-400">× {item.quantity}</span>
              </span>
              <span className="font-medium text-ink-900">{formatPrice(item.subtotal)}</span>
            </div>
          ))}
        </div>

        <div className="mt-4 flex flex-col gap-1.5 border-t border-ink-100 pt-4 text-sm">
          <div className="flex justify-between text-ink-500">
            <span>Subtotal</span>
            <span className="text-ink-900">{formatPrice(order.subtotal)}</span>
          </div>
          <div className="flex justify-between text-ink-500">
            <span>Envío</span>
            <span className="text-ink-900">
              {order.shipping_cost === 0 ? "Gratis" : formatPrice(order.shipping_cost)}
            </span>
          </div>
          <div className="flex justify-between pt-2 text-base font-bold text-ink-900">
            <span>Total</span>
            <span>{formatPrice(order.total)}</span>
          </div>
        </div>

        <div className="mt-6 grid gap-3 border-t border-ink-100 pt-6 text-sm sm:grid-cols-2">
          <div>
            <p className="font-semibold text-ink-900">Entrega</p>
            <p className="text-ink-500">{DELIVERY_LABEL[order.delivery_method]}</p>
            {order.delivery_method === "shipping" && (
              <p className="text-ink-500">
                {order.address} {order.address_number}, {order.city}, {order.province}
              </p>
            )}
          </div>
          <div>
            <p className="font-semibold text-ink-900">Contacto</p>
            <p className="text-ink-500">
              {order.customer_first_name} {order.customer_last_name}
            </p>
            <p className="text-ink-500">{order.customer_phone}</p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap justify-center gap-3">
        <LinkButton href="/tienda">Seguir comprando</LinkButton>
        <LinkButton
          href={buildWhatsAppUrl(`Hola SIA Agro, quiero consultar sobre mi pedido #${order.order_number}.`)}
          target="_blank"
          variant="outline"
        >
          <MessageCircle className="h-4 w-4" />
          Consultar por WhatsApp
        </LinkButton>
      </div>
    </Container>
  );
}
