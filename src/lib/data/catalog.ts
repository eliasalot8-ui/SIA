import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database, ProductWithRelations } from "@/lib/types/database.types";

type Client = SupabaseClient<Database>;

const PRODUCT_SELECT = `
  *,
  category:categories ( id, name, slug ),
  brand:brands ( id, name, slug, logo_url ),
  product_images ( id, url, sort_order )
`;

export async function getCategories(supabase: Client, activeOnly = true) {
  let query = supabase.from("categories").select("*").order("sort_order", { ascending: true });
  if (activeOnly) query = query.eq("active", true);
  const { data, error } = await query;
  if (error) throw error;
  return data;
}

export async function getBrands(supabase: Client, activeOnly = true) {
  let query = supabase.from("brands").select("*").order("sort_order", { ascending: true });
  if (activeOnly) query = query.eq("active", true);
  const { data, error } = await query;
  if (error) throw error;
  return data;
}

export async function getFeaturedProducts(supabase: Client, limit = 8) {
  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("active", true)
    .eq("featured", true)
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data as unknown as ProductWithRelations[];
}

export async function getOfferProducts(supabase: Client, limit = 8) {
  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("active", true)
    .eq("on_sale", true)
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data as unknown as ProductWithRelations[];
}

export interface ProductFilters {
  search?: string;
  categorySlug?: string;
  brandSlug?: string;
  onSaleOnly?: boolean;
  sort?: "relevance" | "price-asc" | "price-desc" | "newest";
  page?: number;
  pageSize?: number;
}

export async function getProducts(supabase: Client, filters: ProductFilters = {}) {
  const { search, categorySlug, brandSlug, onSaleOnly, sort = "newest", page = 1, pageSize = 24 } =
    filters;

  let query = supabase
    .from("products")
    .select(PRODUCT_SELECT, { count: "exact" })
    .eq("active", true);

  if (search && search.trim().length > 0) {
    const term = search.trim().replace(/[%,]/g, " ");
    query = query.or(`name.ilike.%${term}%,description.ilike.%${term}%`);
  }

  if (categorySlug) {
    const { data: category } = await supabase
      .from("categories")
      .select("id")
      .eq("slug", categorySlug)
      .single();
    if (category) query = query.eq("category_id", category.id);
    else query = query.eq("category_id", "00000000-0000-0000-0000-000000000000");
  }

  if (brandSlug) {
    const { data: brand } = await supabase.from("brands").select("id").eq("slug", brandSlug).single();
    if (brand) query = query.eq("brand_id", brand.id);
    else query = query.eq("brand_id", "00000000-0000-0000-0000-000000000000");
  }

  if (onSaleOnly) query = query.eq("on_sale", true);

  switch (sort) {
    case "price-asc":
      query = query.order("price", { ascending: true });
      break;
    case "price-desc":
      query = query.order("price", { ascending: false });
      break;
    default:
      query = query.order("created_at", { ascending: false });
  }

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  query = query.range(from, to);

  const { data, error, count } = await query;
  if (error) throw error;

  return {
    products: data as unknown as ProductWithRelations[],
    total: count ?? 0,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil((count ?? 0) / pageSize)),
  };
}

export async function getProductBySlug(supabase: Client, slug: string) {
  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("slug", slug)
    .eq("active", true)
    .maybeSingle();
  if (error) throw error;
  return data as unknown as ProductWithRelations | null;
}

export async function getApprovedReviews(supabase: Client, limit = 6) {
  const { data, error } = await supabase
    .from("reviews")
    .select("*")
    .eq("approved", true)
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data;
}

export async function getRelatedProducts(
  supabase: Client,
  categoryId: string | null,
  excludeId: string,
  limit = 4
) {
  if (!categoryId) return [];
  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("active", true)
    .eq("category_id", categoryId)
    .neq("id", excludeId)
    .limit(limit);
  if (error) throw error;
  return data as unknown as ProductWithRelations[];
}
