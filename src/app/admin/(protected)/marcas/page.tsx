import { createClient } from "@/lib/supabase/server";
import { getBrands } from "@/lib/data/catalog";
import { BrandsManager } from "@/components/admin/brands-manager";

export const metadata = { title: "Marcas · Admin" };

export default async function AdminMarcasPage() {
  const supabase = await createClient();
  const brands = await getBrands(supabase, false);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-display text-2xl font-bold text-ink-900">Marcas</h1>
      <BrandsManager brands={brands} />
    </div>
  );
}
