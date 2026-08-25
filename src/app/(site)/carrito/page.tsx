"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { Package, Trash2 } from "lucide-react";
import { Container } from "@/components/ui/container";
import { LinkButton } from "@/components/ui/button";
import { QuantitySelector } from "@/components/product/quantity-selector";
import { useCartStore } from "@/lib/cart/cart-store";
import { useCartHydrated } from "@/lib/cart/use-cart-hydrated";
import { createClient } from "@/lib/supabase/client";
import { formatPrice } from "@/lib/utils/format";
import { stockLabel } from "@/lib/utils/stock";

export default function CarritoPage() {
  const hydrated = useCartHydrated();
  const items = useCartStore((state) => state.items);
  const setQuantity = useCartStore((state) => state.setQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const syncStock = useCartStore((state) => state.syncStock);
  const subtotal = useCartStore((state) => state.subtotal());

  // Al entrar al carrito, refrescamos el stock real desde Supabase:
  // si cambió (o el producto se desactivó) desde que se agregó, se
  // ajusta la cantidad acá mismo, nunca confiando en lo guardado en
  // localStorage.
  useEffect(() => {
    if (!hydrated || items.length === 0) return;

    let cancelled = false;
    const supabase = createClient();

    supabase
      .from("products")
      .select("id, stock, active")
      .in(
        "id",
        items.map((i) => i.productId)
      )
      .then(({ data }) => {
        if (cancelled || !data) return;
        for (const item of items) {
          const fresh = data.find((p) => p.id === item.productId);
          syncStock(item.productId, fresh && fresh.active ? fresh.stock : 0);
        }
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated]);

  if (!hydrated) {
    return (
      <Container className="py-16">
        <div className="h-64 animate-pulse rounded-card bg-ink-50" />
      </Container>
    );
  }

  if (items.length === 0) {
    return (
      <Container className="flex flex-col items-center gap-4 py-24 text-center">
        <Package className="h-12 w-12 text-ink-300" />
        <h1 className="font-display text-2xl font-bold text-ink-900">Tu carrito está vacío</h1>
        <p className="text-ink-500">Todavía no agregaste productos.</p>
        <LinkButton href="/tienda" className="mt-2">
          Ir a la tienda
        </LinkButton>
      </Container>
    );
  }

  return (
    <Container className="flex flex-col gap-8 py-10 sm:py-14">
      <h1 className="font-display text-3xl font-bold text-ink-900">Tu carrito</h1>

      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="flex flex-col divide-y divide-ink-100 rounded-card border border-ink-100 bg-white">
          {items.map((item) => (
            <div key={item.productId} className="flex gap-4 p-4 sm:p-5">
              <Link
                href={`/producto/${item.slug}`}
                className="relative h-20 w-20 shrink-0 overflow-hidden rounded-control bg-ink-50 sm:h-24 sm:w-24"
              >
                {item.imageUrl ? (
                  <Image src={item.imageUrl} alt={item.name} fill sizes="96px" className="object-contain p-2" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-ink-300">
                    <Package className="h-8 w-8" />
                  </div>
                )}
              </Link>

              <div className="flex flex-1 flex-col gap-2">
                <div className="flex items-start justify-between gap-2">
                  <Link href={`/producto/${item.slug}`} className="font-medium text-ink-900 hover:text-brand-600">
                    {item.name}
                  </Link>
                  <button
                    type="button"
                    onClick={() => removeItem(item.productId)}
                    aria-label="Eliminar del carrito"
                    className="text-ink-400 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <p className="text-sm text-ink-400">
                  {formatPrice(item.price)} c/u ·{" "}
                  <span className={item.stock <= 3 ? "font-medium text-amber-600" : ""}>
                    {stockLabel(item.stock)}
                  </span>
                </p>

                <div className="mt-auto flex items-center justify-between gap-2 pt-1">
                  <QuantitySelector
                    value={item.quantity}
                    max={Math.max(item.stock, 1)}
                    onChange={(qty) => setQuantity(item.productId, qty)}
                  />
                  <span className="font-display text-base font-bold text-ink-900">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="flex h-fit flex-col gap-4 rounded-card border border-ink-100 bg-white p-6">
          <h2 className="font-display text-lg font-bold text-ink-900">Resumen</h2>

          <div className="flex justify-between text-sm text-ink-500">
            <span>Subtotal</span>
            <span className="font-medium text-ink-900">{formatPrice(subtotal)}</span>
          </div>
          <p className="text-xs text-ink-400">El envío se calcula en el siguiente paso.</p>

          <LinkButton href="/checkout" size="lg" fullWidth className="mt-2">
            Iniciar compra
          </LinkButton>
          <LinkButton href="/tienda" variant="ghost" size="sm" fullWidth>
            Seguir comprando
          </LinkButton>
        </div>
      </div>
    </Container>
  );
}
