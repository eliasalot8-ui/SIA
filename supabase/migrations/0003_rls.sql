-- SIA Agro Rafaela · E-commerce
-- 0003: Row Level Security

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.brands enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- =========================================================
-- profiles
-- =========================================================
create policy "profiles_select_own_or_admin"
  on public.profiles for select
  using (id = auth.uid() or public.is_admin());

create policy "profiles_update_own_or_admin"
  on public.profiles for update
  using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());

-- No hay policy de insert/delete: los profiles se crean sólo vía
-- trigger handle_new_user() (security definer) al registrarse.

-- =========================================================
-- categories (lectura pública de activas, escritura sólo admin)
-- =========================================================
create policy "categories_select_public"
  on public.categories for select
  using (active = true or public.is_admin());

create policy "categories_insert_admin"
  on public.categories for insert
  with check (public.is_admin());

create policy "categories_update_admin"
  on public.categories for update
  using (public.is_admin())
  with check (public.is_admin());

create policy "categories_delete_admin"
  on public.categories for delete
  using (public.is_admin());

-- =========================================================
-- brands
-- =========================================================
create policy "brands_select_public"
  on public.brands for select
  using (active = true or public.is_admin());

create policy "brands_insert_admin"
  on public.brands for insert
  with check (public.is_admin());

create policy "brands_update_admin"
  on public.brands for update
  using (public.is_admin())
  with check (public.is_admin());

create policy "brands_delete_admin"
  on public.brands for delete
  using (public.is_admin());

-- =========================================================
-- products
-- =========================================================
create policy "products_select_public"
  on public.products for select
  using (active = true or public.is_admin());

create policy "products_insert_admin"
  on public.products for insert
  with check (public.is_admin());

create policy "products_update_admin"
  on public.products for update
  using (public.is_admin())
  with check (public.is_admin());

create policy "products_delete_admin"
  on public.products for delete
  using (public.is_admin());

-- =========================================================
-- product_images
-- =========================================================
create policy "product_images_select_public"
  on public.product_images for select
  using (
    public.is_admin()
    or exists (
      select 1 from public.products p
      where p.id = product_images.product_id and p.active = true
    )
  );

create policy "product_images_insert_admin"
  on public.product_images for insert
  with check (public.is_admin());

create policy "product_images_update_admin"
  on public.product_images for update
  using (public.is_admin())
  with check (public.is_admin());

create policy "product_images_delete_admin"
  on public.product_images for delete
  using (public.is_admin());

-- =========================================================
-- orders / order_items
--
-- No existe policy de INSERT: los pedidos se crean únicamente a
-- través de la función place_order() (security definer), que
-- recalcula precios y valida stock en el servidor. Así ningún
-- cliente puede insertar un pedido "a mano" con precios propios.
-- =========================================================
create policy "orders_select_own_or_admin"
  on public.orders for select
  using (
    public.is_admin()
    or (user_id is not null and user_id = auth.uid())
  );

create policy "orders_update_admin"
  on public.orders for update
  using (public.is_admin())
  with check (public.is_admin());

create policy "orders_delete_admin"
  on public.orders for delete
  using (public.is_admin());

create policy "order_items_select_own_or_admin"
  on public.order_items for select
  using (
    public.is_admin()
    or exists (
      select 1 from public.orders o
      where o.id = order_items.order_id
        and o.user_id is not null
        and o.user_id = auth.uid()
    )
  );

create policy "order_items_delete_admin"
  on public.order_items for delete
  using (public.is_admin());
