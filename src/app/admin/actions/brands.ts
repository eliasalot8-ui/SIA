"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/require-admin";
import { brandSchema } from "@/lib/validation/taxonomy";
import type { ActionResult } from "./products";

function parse(formData: FormData) {
  return brandSchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug"),
    logoUrl: formData.get("logoUrl") || "",
    active: formData.get("active") === "on",
  });
}

export async function createBrand(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const parsed = parse(formData);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Datos inválidos" };

  const { error } = await supabase.from("brands").insert({
    name: parsed.data.name,
    slug: parsed.data.slug,
    logo_url: parsed.data.logoUrl || null,
    active: parsed.data.active ?? true,
  });

  if (error) {
    return { ok: false, message: error.code === "23505" ? "Ya existe una marca con ese slug." : error.message };
  }

  revalidatePath("/admin/marcas");
  revalidatePath("/");
  revalidatePath("/tienda");
  return { ok: true };
}

export async function updateBrand(id: string, _prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const parsed = parse(formData);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Datos inválidos" };

  const { error } = await supabase
    .from("brands")
    .update({
      name: parsed.data.name,
      slug: parsed.data.slug,
      logo_url: parsed.data.logoUrl || null,
      active: parsed.data.active ?? true,
    })
    .eq("id", id);

  if (error) {
    return { ok: false, message: error.code === "23505" ? "Ya existe una marca con ese slug." : error.message };
  }

  revalidatePath("/admin/marcas");
  revalidatePath("/");
  revalidatePath("/tienda");
  return { ok: true };
}

export async function deleteBrand(id: string) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("brands").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/marcas");
  revalidatePath("/");
}

export async function toggleBrandActive(id: string, active: boolean) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("brands").update({ active }).eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/marcas");
  revalidatePath("/");
}
