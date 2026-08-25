import { Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getAdminProducts } from "@/lib/data/admin";
import { LinkButton } from "@/components/ui/button";
import { ProductsTable } from "@/components/admin/products-table";

export const metadata = { title: "Productos · Admin" };

type SearchParams = Promise<{ q?: string }>;

export default async function AdminProductsPage({ searchParams }: { searchParams: SearchParams }) {
  const { q } = await searchParams;
  const supabase = await createClient();
  const products = await getAdminProducts(supabase, q);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink-900">Productos</h1>
          <p className="text-sm text-ink-500">{products.length} productos cargados</p>
        </div>
        <LinkButton href="/admin/productos/nuevo">
          <Plus className="h-4 w-4" />
          Nuevo producto
        </LinkButton>
      </div>

      <form className="max-w-sm">
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder="Buscar por nombre..."
          className="w-full rounded-control border border-ink-200 bg-white px-3.5 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
        />
      </form>

      <ProductsTable products={products} />
    </div>
  );
}
