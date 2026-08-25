import { createClient } from "@/lib/supabase/server";
import { ReviewsManager } from "@/components/admin/reviews-manager";

export const metadata = { title: "Reseñas · Admin" };

export default async function AdminResenasPage() {
  const supabase = await createClient();
  const { data: reviews } = await supabase
    .from("reviews")
    .select("*")
    .order("approved", { ascending: true })
    .order("created_at", { ascending: false });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink-900">Reseñas</h1>
        <p className="text-sm text-ink-500">Moderá qué reseñas se muestran en la home.</p>
      </div>
      <ReviewsManager reviews={reviews ?? []} />
    </div>
  );
}
