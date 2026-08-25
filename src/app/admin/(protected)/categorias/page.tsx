import { createClient } from "@/lib/supabase/server";
import { getCategories } from "@/lib/data/catalog";
import { CategoriesManager } from "@/components/admin/categories-manager";

export const metadata = { title: "Categorías · Admin" };

export default async function AdminCategoriasPage() {
  const supabase = await createClient();
  const categories = await getCategories(supabase, false);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-display text-2xl font-bold text-ink-900">Categorías</h1>
      <CategoriesManager categories={categories} />
    </div>
  );
}
