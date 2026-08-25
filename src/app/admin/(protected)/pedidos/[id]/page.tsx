import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getAdminOrderById } from "@/lib/data/admin";
import { OrderStatusSelect } from "@/components/admin/order-status-select";
import { formatDate, formatPrice } from "@/lib/utils/format";

export const metadata = { title: "Pedido · Admin" };

type Params = Promise<{ id: string }>;

const DELIVERY_LABEL: Record<string, string> = {
  pickup: "Retiro en el local",
  shipping: "Envío a domicilio",
};

export default async function AdminPedidoDetailPage({ params }: { params: Params }) {
  const { id } = await params;
  const supabase = await createClient();
  const { order, items } = await getAdminOrderById(supabase, id);

  if (!order) notFound();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink-900">Pedido #{order.order_number}</h1>
          <p className="text-sm text-ink-500">{formatDate(order.created_at)}</p>
        </div>
        <OrderStatusSelect orderId={order.id} status={order.status} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="flex flex-col gap-6">
          <div className="rounded-card border border-ink-100 bg-white">
            <div className="border-b border-ink-100 p-5">
              <h2 className="font-display text-base font-bold text-ink-900">Productos</h2>
            </div>
            <div className="flex flex-col divide-y divide-ink-100">
              {items.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-3 p-4 text-sm">
                  <div>
                    <p className="font-medium text-ink-900">{item.product_name}</p>
                    <p className="text-ink-400">
                      {formatPrice(item.unit_price)} × {item.quantity}
                    </p>
                  </div>
                  <span className="font-medium text-ink-900">{formatPrice(item.subtotal)}</span>
                </div>
              ))}
            </div>
            <div className="flex flex-col gap-1.5 border-t border-ink-100 p-5 text-sm">
              <div className="flex justify-between text-ink-500">
                <span>Subtotal</span>
                <span className="text-ink-900">{formatPrice(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-ink-500">
                <span>Envío</span>
                <span className="text-ink-900">{formatPrice(order.shipping_cost)}</span>
              </div>
              <div className="flex justify-between pt-2 text-base font-bold text-ink-900">
                <span>Total</span>
                <span>{formatPrice(order.total)}</span>
              </div>
            </div>
          </div>

          {order.notes && (
            <div className="rounded-card border border-ink-100 bg-white p-5">
              <h2 className="mb-2 font-display text-base font-bold text-ink-900">Notas del cliente</h2>
              <p className="text-sm text-ink-600">{order.notes}</p>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-6">
          <div className="rounded-card border border-ink-100 bg-white p-5">
            <h2 className="mb-3 font-display text-base font-bold text-ink-900">Cliente</h2>
            <dl className="flex flex-col gap-2 text-sm">
              <div>
                <dt className="text-ink-400">Nombre</dt>
                <dd className="text-ink-900">
                  {order.customer_first_name} {order.customer_last_name}
                </dd>
              </div>
              <div>
                <dt className="text-ink-400">Email</dt>
                <dd className="text-ink-900">{order.customer_email}</dd>
              </div>
              <div>
                <dt className="text-ink-400">Teléfono</dt>
                <dd className="text-ink-900">{order.customer_phone}</dd>
              </div>
            </dl>
          </div>

          <div className="rounded-card border border-ink-100 bg-white p-5">
            <h2 className="mb-3 font-display text-base font-bold text-ink-900">Entrega</h2>
            <p className="text-sm font-medium text-ink-900">{DELIVERY_LABEL[order.delivery_method]}</p>
            {order.delivery_method === "shipping" && (
              <p className="mt-1 text-sm text-ink-500">
                {order.address} {order.address_number}
                {order.address_extra ? `, ${order.address_extra}` : ""}
                <br />
                {order.city}, {order.province} {order.postal_code ? `(${order.postal_code})` : ""}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
