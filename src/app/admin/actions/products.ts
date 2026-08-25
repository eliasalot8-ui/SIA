"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/require-admin";
import { productSchema } from "@/lib/validation/product";

export interface ActionResult {
  ok: boolean;
  id?: string;
  message?: string;
  fieldErrors?: Record<string, string>;
}

function parseFormData(formData: FormData) {
  return productSchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug"),
    description: formData.get("description"),
    price: formData.get("price"),
    compareAtPrice: formData.get("compareAtPrice") || undefined,
    stock: formData.get("stock"),
    categoryId: formData.get("categoryId") || "",
    brandId: formData.get("brandId") || "",
    imageUrl: formData.get("imageUrl") || "",
    featured: formData.get("featured") === "on",
    onSale: formData.get("onSale") === "on",
    active: formData.get("active") === "on",
    galleryUrls: formData.getAll("galleryUrls").map(String),
  });
}

function toFieldErrors(error: import("zod").ZodError) {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) fieldErrors[String(issue.path[0])] = issue.message;
  return fieldErrors;
}

export async function createProduct(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const parsed = parseFormData(formData);

  if (!parsed.success) {
    return { ok: false, message: "Revisá los datos del producto.", fieldErrors: toFieldErrors(parsed.error) };
  }

  const { data: product, error } = await supabase
    .from("products")
    .insert({
      name: parsed.data.name,
      slug: parsed.data.slug,
      description: parsed.data.description || null,
      price: parsed.data.price,
      compare_at_price: parsed.data.compareAtPrice || null,
      stock: parsed.data.stock,
      category_id: parsed.data.categoryId || null,
      brand_id: parsed.data.brandId || null,
      image_url: parsed.data.imageUrl || null,
      featured: parsed.data.featured ?? false,
      on_sale: parsed.data.onSale ?? false,
      active: parsed.data.active ?? true,
    })
    .select("id")
    .single();

  if (error) {
    return {
      ok: false,
      message: error.code === "23505" ? "Ya existe un producto con ese slug." : error.message,
    };
  }

  if (parsed.data.galleryUrls && parsed.data.galleryUrls.length > 0) {
    await supabase.from("product_images").insert(
      parsed.data.galleryUrls.map((url, idx) => ({ product_id: product.id, url, sort_order: idx }))
    );
  }

  revalidatePath("/admin/productos");
  revalidatePath("/tienda");
  return { ok: true, id: product.id };
}

export async function updateProduct(
  id: string,
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const parsed = parseFormData(formData);

  if (!parsed.success) {
    return { ok: false, message: "Revisá los datos del producto.", fieldErrors: toFieldErrors(parsed.error) };
  }

  const { error } = await supabase
    .from("products")
    .update({
      name: parsed.data.name,
      slug: parsed.data.slug,
      description: parsed.data.description || null,
      price: parsed.data.price,
      compare_at_price: parsed.data.compareAtPrice || null,
      stock: parsed.data.stock,
      category_id: parsed.data.categoryId || null,
      brand_id: parsed.data.brandId || null,
      image_url: parsed.data.imageUrl || null,
      featured: parsed.data.featured ?? false,
      on_sale: parsed.data.onSale ?? false,
      active: parsed.data.active ?? true,
    })
    .eq("id", id);

  if (error) {
    return {
      ok: false,
      message: error.code === "23505" ? "Ya existe un producto con ese slug." : error.message,
    };
  }

  await supabase.from("product_images").delete().eq("product_id", id);
  if (parsed.data.galleryUrls && parsed.data.galleryUrls.length > 0) {
    await supabase.from("product_images").insert(
      parsed.data.galleryUrls.map((url, idx) => ({ product_id: id, url, sort_order: idx }))
    );
  }

  revalidatePath("/admin/productos");
  revalidatePath("/tienda");
  revalidatePath(`/producto/${parsed.data.slug}`);
  return { ok: true, id };
}

export async function deleteProduct(id: string) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/productos");
  revalidatePath("/tienda");
}

export async function toggleProductActive(id: string, active: boolean) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("products").update({ active }).eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/productos");
  revalidatePath("/tienda");
}
