import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database, ProductWithRelations } from "@/lib/types/database.types";

type Client = SupabaseClient<Database>;

const LOW_STOCK_THRESHOLD = 5;

const ADMIN_PRODUCT_SELECT = `
  *,
  category:categories ( id, name, slug ),
  brand:brands ( id, name, slug, logo_url ),
  product_images ( id, url, sort_order )
`;

export async function getAdminProducts(supabase: Client, search?: string) {
  let query = supabase
    .from("products")
    .select(ADMIN_PRODUCT_SELECT)
    .order("created_at", { ascending: false });

  if (search && search.trim().length > 0) {
    const term = search.trim().replace(/[%,]/g, " ");
    query = query.ilike("name", `%${term}%`);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data as unknown as ProductWithRelations[];
}

export async function getAdminProductById(supabase: Client, id: string) {
  const { data, error } = await supabase
    .from("products")
    .select(ADMIN_PRODUCT_SELECT)
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data as unknown as ProductWithRelations | null;
}

export async function getDashboardStats(supabase: Client) {
  const [
    { count: totalProducts },
    { count: outOfStock },
    { count: lowStock },
    { count: totalOrders },
    { count: pendingOrders },
    { data: recentOrders },
  ] = await Promise.all([
    supabase.from("products").select("*", { count: "exact", head: true }),
    supabase.from("products").select("*", { count: "exact", head: true }).eq("stock", 0),
    supabase
      .from("products")
      .select("*", { count: "exact", head: true })
      .gt("stock", 0)
      .lte("stock", LOW_STOCK_THRESHOLD),
    supabase.from("orders").select("*", { count: "exact", head: true }),
    supabase.from("orders").select("*", { count: "exact", head: true }).eq("status", "pendiente"),
    supabase
      .from("orders")
      .select("id, order_number, customer_first_name, customer_last_name, total, status, created_at")
      .order("created_at", { ascending: false })
      .limit(6),
  ]);

  return {
    totalProducts: totalProducts ?? 0,
    outOfStock: outOfStock ?? 0,
    lowStock: lowStock ?? 0,
    totalOrders: totalOrders ?? 0,
    pendingOrders: pendingOrders ?? 0,
    recentOrders: recentOrders ?? [],
  };
}

export async function getAdminOrders(supabase: Client, status?: string) {
  let query = supabase.from("orders").select("*").order("created_at", { ascending: false });
  if (status) query = query.eq("status", status as never);
  const { data, error } = await query;
  if (error) throw error;
  return data;
}

export async function getAdminOrderById(supabase: Client, id: string) {
  const [{ data: order, error: orderError }, { data: items, error: itemsError }] = await Promise.all([
    supabase.from("orders").select("*").eq("id", id).maybeSingle(),
    supabase.from("order_items").select("*").eq("order_id", id),
  ]);
  if (orderError) throw orderError;
  if (itemsError) throw itemsError;
  return { order, items: items ?? [] };
}

export { LOW_STOCK_THRESHOLD };
