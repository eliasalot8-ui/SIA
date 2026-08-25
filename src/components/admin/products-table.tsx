"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useTransition } from "react";
import { Package, Pencil, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatPrice } from "@/lib/utils/format";
import { stockLabel } from "@/lib/utils/stock";
import { deleteProduct, toggleProductActive } from "@/app/admin/actions/products";
import { cn } from "@/lib/utils/cn";
import type { ProductWithRelations } from "@/lib/types/database.types";

export function ProductsTable({ products }: { products: ProductWithRelations[] }) {
  const [isPending, startTransition] = useTransition();
  const [pendingId, setPendingId] = useState<string | null>(null);

  function handleToggle(id: string, next: boolean) {
    setPendingId(id);
    startTransition(async () => {
      await toggleProductActive(id, next);
      setPendingId(null);
    });
  }

  function handleDelete(id: string, name: string) {
    if (!confirm(`¿Eliminar "${name}"? Esta acción no se puede deshacer.`)) return;
    setPendingId(id);
    startTransition(async () => {
      await deleteProduct(id);
      setPendingId(null);
    });
  }

  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-card border border-dashed border-ink-200 py-16 text-center">
        <Package className="h-8 w-8 text-ink-300" />
        <p className="text-sm text-ink-500">No hay productos que coincidan.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-card border border-ink-100 bg-white">
      <table className="w-full min-w-[720px] text-sm">
        <thead>
          <tr className="border-b border-ink-100 text-left text-xs font-semibold uppercase tracking-wide text-ink-400">
            <th className="p-4">Producto</th>
            <th className="p-4">Precio</th>
            <th className="p-4">Stock</th>
            <th className="p-4">Estado</th>
            <th className="p-4 text-right">Acciones</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-ink-100">
          {products.map((product) => (
            <tr key={product.id} className={cn(pendingId === product.id && isPending && "opacity-50")}>
              <td className="p-4">
                <div className="flex items-center gap-3">
                  <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-control bg-ink-50">
                    {product.image_url ? (
                      <Image src={product.image_url} alt="" fill sizes="48px" className="object-contain p-1" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-ink-300">
                        <Package className="h-5 w-5" />
                      </div>
                    )}
                  </div>
                  <div>
                    <p className="font-medium text-ink-900">{product.name}</p>
                    <p className="text-xs text-ink-400">
                      {product.brand?.name ?? "Sin marca"} · {product.category?.name ?? "Sin categoría"}
                    </p>
                  </div>
                </div>
              </td>
              <td className="p-4 font-medium text-ink-900">{formatPrice(product.price)}</td>
              <td className="p-4">
                <span className={product.stock <= 3 ? "font-medium text-amber-600" : "text-ink-600"}>
                  {stockLabel(product.stock)}
                </span>
              </td>
              <td className="p-4">
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleToggle(product.id, !product.active)}
                  className="cursor-pointer"
                >
                  <Badge tone={product.active ? "success" : "neutral"}>
                    {product.active ? "Activo" : "Inactivo"}
                  </Badge>
                </button>
              </td>
              <td className="p-4">
                <div className="flex justify-end gap-2">
                  <Link
                    href={`/admin/productos/${product.id}`}
                    className="rounded-control p-2 text-ink-500 hover:bg-ink-50 hover:text-brand-600"
                    aria-label="Editar"
                  >
                    <Pencil className="h-4 w-4" />
                  </Link>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleDelete(product.id, product.name)}
                    className="rounded-control p-2 text-ink-500 hover:bg-red-50 hover:text-red-600"
                    aria-label="Eliminar"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
