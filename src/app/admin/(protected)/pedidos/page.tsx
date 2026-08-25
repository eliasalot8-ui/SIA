import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getAdminOrders } from "@/lib/data/admin";
import { Badge } from "@/components/ui/badge";
import { formatDate, formatPrice } from "@/lib/utils/format";
import { ORDER_STATUS_FLOW, ORDER_STATUS_LABEL, ORDER_STATUS_TONE } from "@/lib/orders/status";
import { cn } from "@/lib/utils/cn";

export const metadata = { title: "Pedidos · Admin" };

type SearchParams = Promise<{ estado?: string }>;

export default async function AdminPedidosPage({ searchParams }: { searchParams: SearchParams }) {
  const { estado } = await searchParams;
  const supabase = await createClient();
  const orders = await getAdminOrders(supabase, estado);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-display text-2xl font-bold text-ink-900">Pedidos</h1>

      <div className="flex flex-wrap gap-2">
        <Link
          href="/admin/pedidos"
          className={cn(
            "rounded-full border px-3.5 py-1.5 text-xs font-semibold",
            !estado ? "border-brand-500 bg-brand-50 text-brand-700" : "border-ink-200 text-ink-600"
          )}
        >
          Todos
        </Link>
        {ORDER_STATUS_FLOW.map((status) => (
          <Link
            key={status}
            href={`/admin/pedidos?estado=${status}`}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-xs font-semibold",
              estado === status ? "border-brand-500 bg-brand-50 text-brand-700" : "border-ink-200 text-ink-600"
            )}
          >
            {ORDER_STATUS_LABEL[status]}
          </Link>
        ))}
      </div>

      {orders.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-card border border-dashed border-ink-200 py-16 text-center">
          <ShoppingBag className="h-8 w-8 text-ink-300" />
          <p className="text-sm text-ink-500">No hay pedidos en este estado.</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-card border border-ink-100 bg-white">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-ink-100 text-left text-xs font-semibold uppercase tracking-wide text-ink-400">
                <th className="p-4">Pedido</th>
                <th className="p-4">Cliente</th>
                <th className="p-4">Fecha</th>
                <th className="p-4">Total</th>
                <th className="p-4">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100">
              {orders.map((order) => (
                <tr key={order.id} className="cursor-pointer hover:bg-ink-50/60">
                  <td className="p-0">
                    <Link href={`/admin/pedidos/${order.id}`} className="block p-4 font-medium text-ink-900">
                      #{order.order_number}
                    </Link>
                  </td>
                  <td className="p-4 text-ink-600">
                    {order.customer_first_name} {order.customer_last_name}
                  </td>
                  <td className="p-4 text-ink-500">{formatDate(order.created_at)}</td>
                  <td className="p-4 font-medium text-ink-900">{formatPrice(order.total)}</td>
                  <td className="p-4">
                    <Badge tone={ORDER_STATUS_TONE[order.status]}>{ORDER_STATUS_LABEL[order.status]}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
