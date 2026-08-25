"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

const schema = z.object({
  authorName: z.string().trim().min(2, "Ingresá tu nombre").max(80),
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().min(5, "Contanos un poco más").max(600),
});

export type ReviewFormState = {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Record<string, string>;
};

export async function submitReview(
  _prevState: ReviewFormState,
  formData: FormData
): Promise<ReviewFormState> {
  const parsed = schema.safeParse({
    authorName: formData.get("authorName"),
    rating: formData.get("rating"),
    comment: formData.get("comment"),
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      fieldErrors[String(issue.path[0])] = issue.message;
    }
    return { status: "error", fieldErrors };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("reviews").insert({
    author_name: parsed.data.authorName,
    rating: parsed.data.rating,
    comment: parsed.data.comment,
    approved: false,
  });

  if (error) {
    return { status: "error", message: "No pudimos guardar tu reseña. Probá de nuevo." };
  }

  revalidatePath("/");
  return {
    status: "success",
    message: "¡Gracias! Tu reseña quedó pendiente de aprobación.",
  };
}
