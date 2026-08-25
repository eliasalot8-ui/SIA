"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/require-admin";
import { categorySchema } from "@/lib/validation/taxonomy";
import type { ActionResult } from "./products";

function parse(formData: FormData) {
  return categorySchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug"),
    description: formData.get("description"),
    active: formData.get("active") === "on",
  });
}

export async function createCategory(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const parsed = parse(formData);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Datos inválidos" };

  const { error } = await supabase.from("categories").insert({
    name: parsed.data.name,
    slug: parsed.data.slug,
    description: parsed.data.description || null,
    active: parsed.data.active ?? true,
  });

  if (error) {
    return { ok: false, message: error.code === "23505" ? "Ya existe una categoría con ese slug." : error.message };
  }

  revalidatePath("/admin/categorias");
  revalidatePath("/");
  revalidatePath("/tienda");
  return { ok: true };
}

export async function updateCategory(
  id: string,
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const parsed = parse(formData);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Datos inválidos" };

  const { error } = await supabase
    .from("categories")
    .update({
      name: parsed.data.name,
      slug: parsed.data.slug,
      description: parsed.data.description || null,
      active: parsed.data.active ?? true,
    })
    .eq("id", id);

  if (error) {
    return { ok: false, message: error.code === "23505" ? "Ya existe una categoría con ese slug." : error.message };
  }

  revalidatePath("/admin/categorias");
  revalidatePath("/");
  revalidatePath("/tienda");
  return { ok: true };
}

export async function deleteCategory(id: string) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("categories").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/categorias");
  revalidatePath("/");
}

export async function toggleCategoryActive(id: string, active: boolean) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("categories").update({ active }).eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/categorias");
  revalidatePath("/");
}
