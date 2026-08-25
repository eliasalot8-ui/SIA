import type { OrderStatus } from "@/lib/types/database.types";

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  pendiente: "Pendiente",
  confirmado: "Confirmado",
  preparando: "Preparando",
  enviado: "Enviado",
  entregado: "Entregado",
  cancelado: "Cancelado",
};

export const ORDER_STATUS_TONE: Record<
  OrderStatus,
  "brand" | "ink" | "success" | "warning" | "danger" | "neutral"
> = {
  pendiente: "warning",
  confirmado: "brand",
  preparando: "brand",
  enviado: "ink",
  entregado: "success",
  cancelado: "danger",
};

export const ORDER_STATUS_FLOW: OrderStatus[] = [
  "pendiente",
  "confirmado",
  "preparando",
  "enviado",
  "entregado",
  "cancelado",
];
