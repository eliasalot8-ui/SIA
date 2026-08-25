import type { Metadata } from "next";
import { PackageSearch } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getBrands, getCategories, getProducts } from "@/lib/data/catalog";
import { Container } from "@/components/ui/container";
import { FiltersBar } from "@/components/catalog/filters-bar";
import { ProductGrid } from "@/components/catalog/product-grid";
import { Pagination } from "@/components/catalog/pagination";

export const metadata: Metadata = {
  title: "Tienda",
  description: "Repuestos agrícolas, herramientas y motoimplementos disponibles en SIA Agro Rafaela.",
};

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function TiendaPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const supabase = await createClient();

  const search = first(params.q) ?? "";
  const categorySlug = first(params.categoria) ?? "";
  const brandSlug = first(params.marca) ?? "";
  const onSaleOnly = first(params.oferta) === "1";
  const sort = (first(params.orden) as "newest" | "price-asc" | "price-desc") ?? "newest";
  const page = Math.max(1, Number(first(params.page)) || 1);

  const [categories, brands, result] = await Promise.all([
    getCategories(supabase),
    getBrands(supabase),
    getProducts(supabase, {
      search,
      categorySlug: categorySlug || undefined,
      brandSlug: brandSlug || undefined,
      onSaleOnly,
      sort,
      page,
      pageSize: 24,
    }),
  ]);

  function buildHref(targetPage: number) {
    const usp = new URLSearchParams();
    if (search) usp.set("q", search);
    if (categorySlug) usp.set("categoria", categorySlug);
    if (brandSlug) usp.set("marca", brandSlug);
    if (onSaleOnly) usp.set("oferta", "1");
    if (sort !== "newest") usp.set("orden", sort);
    if (targetPage > 1) usp.set("page", String(targetPage));
    const qs = usp.toString();
    return qs ? `/tienda?${qs}` : "/tienda";
  }

  return (
    <Container className="flex flex-col gap-8 py-10 sm:py-14">
      <div className="flex flex-col gap-2">
        <h1 className="font-display text-3xl font-bold text-ink-900 sm:text-4xl">Tienda</h1>
        <p className="text-ink-500">
          {result.total} {result.total === 1 ? "producto encontrado" : "productos encontrados"}
        </p>
      </div>

      <FiltersBar categories={categories} brands={brands} />

      {result.products.length > 0 ? (
        <>
          <ProductGrid products={result.products} />
          <Pagination page={result.page} totalPages={result.totalPages} buildHref={buildHref} />
        </>
      ) : (
        <div className="flex flex-col items-center gap-3 rounded-card border border-dashed border-ink-200 py-20 text-center">
          <PackageSearch className="h-10 w-10 text-ink-300" />
          <p className="font-medium text-ink-700">No encontramos productos con esos filtros</p>
          <p className="text-sm text-ink-400">Probá con otra búsqueda o quitá algún filtro.</p>
        </div>
      )}
    </Container>
  );
}
