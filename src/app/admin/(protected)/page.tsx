import Link from "next/link";
import { AlertTriangle, Package, PackageX, ShoppingBag, Clock3 } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getDashboardStats } from "@/lib/data/admin";
import { StatCard } from "@/components/admin/stat-card";
import { Badge } from "@/components/ui/badge";
import { formatDate, formatPrice } from "@/lib/utils/format";
import { ORDER_STATUS_LABEL, ORDER_STATUS_TONE } from "@/lib/orders/status";

export const metadata = { title: "Dashboard · Admin" };

export default async function AdminDashboardPage() {
  const supabase = await createClient();
  const stats = await getDashboardStats(supabase);

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink-900">Dashboard</h1>
        <p className="text-sm text-ink-500">Resumen general de la tienda.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <StatCard label="Productos" value={stats.totalProducts} icon={Package} />
        <StatCard label="Sin stock" value={stats.outOfStock} icon={PackageX} tone="danger" />
        <StatCard label="Stock bajo" value={stats.lowStock} icon={AlertTriangle} tone="warning" />
        <StatCard label="Pedidos totales" value={stats.totalOrders} icon={ShoppingBag} />
        <StatCard label="Pedidos pendientes" value={stats.pendingOrders} icon={Clock3} tone="warning" />
      </div>

      <div className="rounded-card border border-ink-100 bg-white">
        <div className="flex items-center justify-between border-b border-ink-100 p-5">
          <h2 className="font-display text-lg font-bold text-ink-900">Ventas recientes</h2>
          <Link href="/admin/pedidos" className="text-sm font-semibold text-brand-600 hover:text-brand-700">
            Ver todos
          </Link>
        </div>

        {stats.recentOrders.length === 0 ? (
          <p className="p-8 text-center text-sm text-ink-400">Todavía no hay pedidos.</p>
        ) : (
          <div className="flex flex-col divide-y divide-ink-100">
            {stats.recentOrders.map((order) => (
              <Link
                key={order.id}
                href={`/admin/pedidos/${order.id}`}
                className="flex flex-wrap items-center justify-between gap-2 p-4 transition-colors hover:bg-ink-50/60"
              >
                <div>
                  <p className="font-medium text-ink-900">
                    #{order.order_number} · {order.customer_first_name} {order.customer_last_name}
                  </p>
                  <p className="text-xs text-ink-400">{formatDate(order.created_at)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge tone={ORDER_STATUS_TONE[order.status]}>{ORDER_STATUS_LABEL[order.status]}</Badge>
                  <span className="font-display font-bold text-ink-900">{formatPrice(order.total)}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
