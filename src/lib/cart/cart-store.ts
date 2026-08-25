"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface CartItem {
  productId: string;
  name: string;
  slug: string;
  price: number;
  imageUrl: string | null;
  stock: number;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  removeItem: (productId: string) => void;
  setQuantity: (productId: string, quantity: number) => void;
  syncStock: (productId: string, stock: number) => void;
  clear: () => void;
  totalItems: () => number;
  subtotal: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (item, quantity = 1) => {
        if (item.stock <= 0) return;

        set((state) => {
          const existing = state.items.find((i) => i.productId === item.productId);

          if (existing) {
            const nextQty = Math.min(existing.quantity + quantity, item.stock);
            return {
              items: state.items.map((i) =>
                i.productId === item.productId
                  ? { ...i, quantity: nextQty, stock: item.stock }
                  : i
              ),
            };
          }

          const clampedQty = Math.min(Math.max(quantity, 1), item.stock);
          return { items: [...state.items, { ...item, quantity: clampedQty }] };
        });
      },

      removeItem: (productId) => {
        set((state) => ({ items: state.items.filter((i) => i.productId !== productId) }));
      },

      setQuantity: (productId, quantity) => {
        set((state) => ({
          items: state.items
            .map((i) => {
              if (i.productId !== productId) return i;
              const clamped = Math.min(Math.max(quantity, 0), i.stock);
              return { ...i, quantity: clamped };
            })
            .filter((i) => i.quantity > 0),
        }));
      },

      syncStock: (productId, stock) => {
        set((state) => ({
          items: state.items
            .map((i) =>
              i.productId === productId
                ? { ...i, stock, quantity: Math.min(i.quantity, stock) }
                : i
            )
            .filter((i) => i.quantity > 0),
        }));
      },

      clear: () => set({ items: [] }),

      totalItems: () => get().items.reduce((sum, i) => sum + i.quantity, 0),

      subtotal: () => get().items.reduce((sum, i) => sum + i.quantity * i.price, 0),
    }),
    {
      name: "sia-agro-cart",
      version: 1,
    }
  )
);
