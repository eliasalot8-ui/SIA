"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useState, useTransition } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Select } from "@/components/ui/field";
import { cn } from "@/lib/utils/cn";
import type { Brand, Category } from "@/lib/types/database.types";

const SORT_OPTIONS = [
  { value: "newest", label: "Más recientes" },
  { value: "price-asc", label: "Precio: menor a mayor" },
  { value: "price-desc", label: "Precio: mayor a menor" },
];

export function FiltersBar({
  categories,
  brands,
}: {
  categories: Category[];
  brands: Brand[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [search, setSearch] = useState(searchParams.get("q") ?? "");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const activeCategory = searchParams.get("categoria") ?? "";
  const activeBrand = searchParams.get("marca") ?? "";
  const activeSort = searchParams.get("orden") ?? "newest";
  const onSaleOnly = searchParams.get("oferta") === "1";

  function updateParams(updates: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(updates)) {
      if (value === null || value === "") params.delete(key);
      else params.set(key, value);
    }
    params.delete("page");
    startTransition(() => {
      router.push(`${pathname}?${params.toString()}`);
    });
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    updateParams({ q: search || null });
  }

  const hasActiveFilters = activeCategory || activeBrand || onSaleOnly || searchParams.get("q");

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row">
        <form onSubmit={handleSearchSubmit} className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar productos, repuestos, marcas..."
            className="w-full rounded-control border border-ink-200 bg-white py-2.5 pl-10 pr-4 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
          />
        </form>

        <button
          type="button"
          onClick={() => setMobileFiltersOpen((v) => !v)}
          className="flex items-center justify-center gap-2 rounded-control border border-ink-200 bg-white px-4 py-2.5 text-sm font-medium text-ink-700 sm:hidden"
        >
          <SlidersHorizontal className="h-4 w-4" />
          Filtros
        </button>

        <Select
          value={activeSort}
          onChange={(e) => updateParams({ orden: e.target.value })}
          className="hidden w-56 sm:block"
        >
          {SORT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </Select>
      </div>

      <div className={cn("flex-col gap-3 sm:flex sm:flex-row", mobileFiltersOpen ? "flex" : "hidden")}>
        <Select
          value={activeCategory}
          onChange={(e) => updateParams({ categoria: e.target.value || null })}
          className="sm:w-56"
        >
          <option value="">Todas las categorías</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.slug}>
              {cat.name}
            </option>
          ))}
        </Select>

        <Select
          value={activeBrand}
          onChange={(e) => updateParams({ marca: e.target.value || null })}
          className="sm:w-56"
        >
          <option value="">Todas las marcas</option>
          {brands.map((brand) => (
            <option key={brand.id} value={brand.slug}>
              {brand.name}
            </option>
          ))}
        </Select>

        <Select
          value={activeSort}
          onChange={(e) => updateParams({ orden: e.target.value })}
          className="sm:hidden"
        >
          {SORT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </Select>

        <button
          type="button"
          onClick={() => updateParams({ oferta: onSaleOnly ? null : "1" })}
          className={cn(
            "rounded-control border px-4 py-2.5 text-sm font-medium transition-colors",
            onSaleOnly
              ? "border-brand-500 bg-brand-50 text-brand-700"
              : "border-ink-200 bg-white text-ink-700 hover:border-brand-300"
          )}
        >
          Sólo ofertas
        </button>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={() => {
              setSearch("");
              router.push(pathname);
            }}
            className="flex items-center gap-1 rounded-control px-3 py-2.5 text-sm font-medium text-ink-500 hover:text-brand-600"
          >
            <X className="h-3.5 w-3.5" />
            Limpiar filtros
          </button>
        )}
      </div>

      {isPending && <p className="text-xs text-ink-400">Actualizando resultados…</p>}
    </div>
  );
}
