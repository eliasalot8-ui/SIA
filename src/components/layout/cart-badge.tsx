"use client";

import { useCartStore } from "@/lib/cart/cart-store";
import { useCartHydrated } from "@/lib/cart/use-cart-hydrated";

export function CartBadge() {
  const hydrated = useCartHydrated();
  const totalItems = useCartStore((state) => state.totalItems());

  const count = hydrated ? totalItems : 0;
  if (count === 0) return null;

  return (
    <span className="absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-ink-900 px-1 text-[10px] font-bold text-white ring-2 ring-white">
      {count > 99 ? "99+" : count}
    </span>
  );
}
