"use client";

import Image from "next/image";
import { useState, useTransition } from "react";
import { BadgeCheck, Plus, Pencil, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BrandForm } from "@/components/admin/brand-form";
import { createBrand, updateBrand, deleteBrand, toggleBrandActive } from "@/app/admin/actions/brands";
import type { Brand } from "@/lib/types/database.types";

export function BrandsManager({ brands }: { brands: Brand[] }) {
  const [mode, setMode] = useState<{ type: "none" } | { type: "create" } | { type: "edit"; brand: Brand }>({
    type: "none",
  });
  const [isPending, startTransition] = useTransition();

  function handleDelete(brand: Brand) {
    if (!confirm(`¿Eliminar la marca "${brand.name}"?`)) return;
    startTransition(() => deleteBrand(brand.id));
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <p className="text-sm text-ink-500">{brands.length} marcas</p>
        {mode.type === "none" && (
          <Button size="sm" onClick={() => setMode({ type: "create" })}>
            <Plus className="h-4 w-4" />
            Nueva marca
          </Button>
        )}
      </div>

      {mode.type === "create" && <BrandForm action={createBrand} onDone={() => setMode({ type: "none" })} />}
      {mode.type === "edit" && (
        <BrandForm
          action={updateBrand.bind(null, mode.brand.id)}
          brand={mode.brand}
          onDone={() => setMode({ type: "none" })}
        />
      )}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {brands.map((brand) => (
          <div key={brand.id} className="flex items-center gap-3 rounded-card border border-ink-100 bg-white p-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-control bg-ink-50">
              {brand.logo_url ? (
                <Image src={brand.logo_url} alt="" width={40} height={40} className="object-contain" />
              ) : (
                <BadgeCheck className="h-5 w-5 text-ink-300" />
              )}
            </div>

            <div className="flex-1">
              <p className="font-medium text-ink-900">{brand.name}</p>
              <button
                type="button"
                disabled={isPending}
                onClick={() => startTransition(() => toggleBrandActive(brand.id, !brand.active))}
              >
                <Badge tone={brand.active ? "success" : "neutral"}>{brand.active ? "Activa" : "Inactiva"}</Badge>
              </button>
            </div>

            <div className="flex gap-1">
              <button
                type="button"
                onClick={() => setMode({ type: "edit", brand })}
                className="rounded-control p-2 text-ink-500 hover:bg-ink-50 hover:text-brand-600"
                aria-label="Editar"
              >
                <Pencil className="h-4 w-4" />
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={() => handleDelete(brand)}
                className="rounded-control p-2 text-ink-500 hover:bg-red-50 hover:text-red-600"
                aria-label="Eliminar"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
