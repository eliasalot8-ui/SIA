import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCategories, getBrands } from "@/lib/data/catalog";
import { getAdminProductById } from "@/lib/data/admin";
import { ProductForm } from "@/components/admin/product-form";
import { updateProduct } from "@/app/admin/actions/products";

export const metadata = { title: "Editar producto · Admin" };

type Params = Promise<{ id: string }>;

export default async function EditarProductoPage({ params }: { params: Params }) {
  const { id } = await params;
  const supabase = await createClient();

  const [product, categories, brands] = await Promise.all([
    getAdminProductById(supabase, id),
    getCategories(supabase, false),
    getBrands(supabase, false),
  ]);

  if (!product) notFound();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink-900">Editar producto</h1>
        <p className="text-sm text-ink-500">{product.name}</p>
      </div>

      <ProductForm
        action={updateProduct.bind(null, id)}
        categories={categories}
        brands={brands}
        product={product}
      />
    </div>
  );
}
