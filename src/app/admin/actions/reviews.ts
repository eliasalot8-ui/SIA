"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/require-admin";

export async function setReviewApproved(reviewId: string, approved: boolean) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("reviews").update({ approved }).eq("id", reviewId);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/resenas");
  revalidatePath("/");
}

export async function deleteReview(reviewId: string) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("reviews").delete().eq("id", reviewId);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/resenas");
  revalidatePath("/");
}
