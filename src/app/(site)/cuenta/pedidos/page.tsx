import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Package } from "lucide-react";
import { Container } from "@/components/ui/container";
import { Badge } from "@/components/ui/badge";
import { LinkButton } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";
import { formatDate, formatPrice } from "@/lib/utils/format";
import { ORDER_STATUS_LABEL, ORDER_STATUS_TONE } from "@/lib/orders/status";

export const metadata: Metadata = { title: "Mis pedidos" };

export default async function MisPedidosPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/identificarse?next=/cuenta/pedidos");

  const { data: orders } = await supabase
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <Container className="flex flex-col gap-8 py-10 sm:py-14">
      <h1 className="font-display text-3xl font-bold text-ink-900">Mis pedidos</h1>

      {!orders || orders.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-card border border-dashed border-ink-200 py-20 text-center">
          <Package className="h-10 w-10 text-ink-300" />
          <p className="font-medium text-ink-700">Todavía no hiciste ningún pedido</p>
          <LinkButton href="/tienda">Ir a la tienda</LinkButton>
        </div>
      ) : (
        <div className="flex flex-col divide-y divide-ink-100 rounded-card border border-ink-100 bg-white">
          {orders.map((order) => (
            <Link
              key={order.id}
              href={`/checkout/confirmacion/${order.id}`}
              className="flex flex-wrap items-center justify-between gap-3 p-5 transition-colors hover:bg-ink-50/60"
            >
              <div>
                <p className="font-semibold text-ink-900">Pedido #{order.order_number}</p>
                <p className="text-sm text-ink-400">{formatDate(order.created_at)}</p>
              </div>
              <Badge tone={ORDER_STATUS_TONE[order.status]}>{ORDER_STATUS_LABEL[order.status]}</Badge>
              <span className="font-display font-bold text-ink-900">{formatPrice(order.total)}</span>
            </Link>
          ))}
        </div>
      )}
    </Container>
  );
}
