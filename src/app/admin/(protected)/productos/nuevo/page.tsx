import { createClient } from "@/lib/supabase/server";
import { getCategories, getBrands } from "@/lib/data/catalog";
import { ProductForm } from "@/components/admin/product-form";
import { createProduct } from "@/app/admin/actions/products";

export const metadata = { title: "Nuevo producto · Admin" };

export default async function NuevoProductoPage() {
  const supabase = await createClient();
  const [categories, brands] = await Promise.all([
    getCategories(supabase, false),
    getBrands(supabase, false),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink-900">Nuevo producto</h1>
        <p className="text-sm text-ink-500">Se publica automáticamente en la tienda al guardar.</p>
      </div>

      <ProductForm action={createProduct} categories={categories} brands={brands} />
    </div>
  );
}
