// Los pedidos de invitados (sin login) no son legibles vía RLS por
// motivos de seguridad (ver supabase/migrations/0003_rls.sql). Para
// poder mostrar la pantalla de confirmación justo después de comprar,
// el resultado de place_order() se guarda una única vez en
// sessionStorage, con el id del pedido en la clave para no pisar
// confirmaciones de compras distintas en la misma pestaña.
export function CONFIRMATION_STORAGE_KEY(orderId: string) {
  return `sia-order-confirmation:${orderId}`;
}
