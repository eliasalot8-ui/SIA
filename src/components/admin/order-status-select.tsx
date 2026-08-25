"use client";

import { useState, useTransition } from "react";
import { Select } from "@/components/ui/field";
import { updateOrderStatus } from "@/app/admin/actions/orders";
import { ORDER_STATUS_FLOW, ORDER_STATUS_LABEL } from "@/lib/orders/status";
import type { OrderStatus } from "@/lib/types/database.types";

export function OrderStatusSelect({ orderId, status }: { orderId: string; status: OrderStatus }) {
  const [current, setCurrent] = useState(status);
  const [isPending, startTransition] = useTransition();

  return (
    <div className="flex items-center gap-3">
      <Select
        value={current}
        disabled={isPending}
        onChange={(e) => {
          const next = e.target.value as OrderStatus;
          setCurrent(next);
          startTransition(() => updateOrderStatus(orderId, next));
        }}
        className="w-48"
      >
        {ORDER_STATUS_FLOW.map((s) => (
          <option key={s} value={s}>
            {ORDER_STATUS_LABEL[s]}
          </option>
        ))}
      </Select>
      {isPending && <span className="text-xs text-ink-400">Guardando...</span>}
    </div>
  );
}
