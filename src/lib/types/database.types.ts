// Tipos manuales que reflejan supabase/migrations/*.sql.
// Si se modifica el esquema, actualizar este archivo (o generarlo con
// `supabase gen types typescript` una vez conectado el proyecto real).
//
// Nota: los tipos "Insert"/"Update" de acá son sólo una ayuda del
// editor. La restricción real de quién puede insertar/actualizar cada
// tabla vive en las políticas RLS (supabase/migrations/0003_rls.sql),
// no en TypeScript — por eso, por ejemplo, "orders" tiene un tipo
// Insert permisivo aunque en la práctica sólo se puede crear un
// pedido a través del RPC place_order().

export type OrderStatus =
  | "pendiente"
  | "confirmado"
  | "preparando"
  | "enviado"
  | "entregado"
  | "cancelado";

export type DeliveryMethod = "shipping" | "pickup";

type ProfilesRow = {
  id: string;
  email: string;
  full_name: string | null;
  role: "customer" | "admin";
  created_at: string;
}

type CategoriesRow = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  active: boolean;
  sort_order: number;
  created_at: string;
}

type BrandsRow = {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  active: boolean;
  sort_order: number;
  created_at: string;
}

type ProductsRow = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  compare_at_price: number | null;
  stock: number;
  category_id: string | null;
  brand_id: string | null;
  image_url: string | null;
  featured: boolean;
  on_sale: boolean;
  active: boolean;
  created_at: string;
  updated_at: string;
}

type ProductImagesRow = {
  id: string;
  product_id: string;
  url: string;
  sort_order: number;
  created_at: string;
}

type OrdersRow = {
  id: string;
  order_number: number;
  user_id: string | null;
  customer_first_name: string;
  customer_last_name: string;
  customer_email: string;
  customer_phone: string;
  delivery_method: DeliveryMethod;
  province: string | null;
  city: string | null;
  postal_code: string | null;
  address: string | null;
  address_number: string | null;
  address_extra: string | null;
  subtotal: number;
  shipping_cost: number;
  total: number;
  status: OrderStatus;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

type OrderItemsRow = {
  id: string;
  order_id: string;
  product_id: string | null;
  product_name: string;
  quantity: number;
  unit_price: number;
  subtotal: number;
}

type ReviewsRow = {
  id: string;
  author_name: string;
  rating: number;
  comment: string;
  approved: boolean;
  created_at: string;
}

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: ProfilesRow;
        Insert: Partial<ProfilesRow> & { id: string; email: string };
        Update: Partial<ProfilesRow>;
        Relationships: [];
      };
      categories: {
        Row: CategoriesRow;
        Insert: Partial<CategoriesRow> & { name: string; slug: string };
        Update: Partial<CategoriesRow>;
        Relationships: [];
      };
      brands: {
        Row: BrandsRow;
        Insert: Partial<BrandsRow> & { name: string; slug: string };
        Update: Partial<BrandsRow>;
        Relationships: [];
      };
      products: {
        Row: ProductsRow;
        Insert: Partial<ProductsRow> & { name: string; slug: string; price: number };
        Update: Partial<ProductsRow>;
        Relationships: [];
      };
      product_images: {
        Row: ProductImagesRow;
        Insert: Partial<ProductImagesRow> & { product_id: string; url: string };
        Update: Partial<ProductImagesRow>;
        Relationships: [];
      };
      orders: {
        Row: OrdersRow;
        Insert: Partial<OrdersRow>;
        Update: Partial<OrdersRow>;
        Relationships: [];
      };
      order_items: {
        Row: OrderItemsRow;
        Insert: Partial<OrderItemsRow>;
        Update: Partial<OrderItemsRow>;
        Relationships: [];
      };
      reviews: {
        Row: ReviewsRow;
        Insert: { author_name: string; rating: number; comment: string; approved?: boolean };
        Update: Partial<Pick<ReviewsRow, "approved">>;
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: {
      place_order: {
        Args: {
          p_customer_first_name: string;
          p_customer_last_name: string;
          p_customer_email: string;
          p_customer_phone: string;
          p_delivery_method: DeliveryMethod;
          p_province: string | null;
          p_city: string | null;
          p_postal_code: string | null;
          p_address: string | null;
          p_address_number: string | null;
          p_address_extra: string | null;
          p_notes: string | null;
          p_items: { product_id: string; quantity: number }[];
        };
        Returns: { order: OrdersRow; items: OrderItemsRow[] };
      };
      is_admin: {
        Args: Record<string, never>;
        Returns: boolean;
      };
    };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
}

export type Category = CategoriesRow;
export type Brand = BrandsRow;
export type Product = ProductsRow;
export type ProductImage = ProductImagesRow;
export type Order = OrdersRow;
export type OrderItem = OrderItemsRow;
export type Review = ReviewsRow;

export type ProductWithRelations = Product & {
  category: Pick<Category, "id" | "name" | "slug"> | null;
  brand: Pick<Brand, "id" | "name" | "slug" | "logo_url"> | null;
  product_images: Pick<ProductImage, "id" | "url" | "sort_order">[];
};
