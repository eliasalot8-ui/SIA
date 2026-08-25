-- SIA Agro Rafaela · E-commerce
-- 0002: funciones y triggers

-- =========================================================
-- updated_at automático
-- =========================================================
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger products_set_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

create trigger orders_set_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

-- =========================================================
-- is_admin(): evita recursión de RLS sobre profiles
-- =========================================================
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'admin'
  );
$$;

grant execute on function public.is_admin() to authenticated, anon;

-- =========================================================
-- handle_new_user(): crea el profile al registrarse en Auth
-- =========================================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, new.raw_user_meta_data ->> 'full_name')
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- =========================================================
-- prevent_role_self_escalation(): un usuario no-admin no puede
-- cambiarse a sí mismo el rol a 'admin' vía UPDATE directo.
-- =========================================================
create or replace function public.prevent_role_self_escalation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role and not public.is_admin() then
    new.role = old.role;
  end if;
  return new;
end;
$$;

create trigger profiles_prevent_role_escalation
  before update on public.profiles
  for each row execute function public.prevent_role_self_escalation();

-- =========================================================
-- place_order(): crea un pedido completo de forma atómica y segura.
-- Recalcula precios y valida stock DESDE LA BASE (nunca confía en
-- lo que mande el cliente). Corre con privilegios elevados
-- (security definer) para poder leer/actualizar products y escribir
-- orders/order_items aunque el que llama sea anon o customer.
--
-- items: jsonb  ->  [{ "product_id": "uuid", "quantity": 2 }, ...]
-- =========================================================
create or replace function public.place_order(
  p_customer_first_name text,
  p_customer_last_name text,
  p_customer_email text,
  p_customer_phone text,
  p_delivery_method text,
  p_province text,
  p_city text,
  p_postal_code text,
  p_address text,
  p_address_number text,
  p_address_extra text,
  p_notes text,
  p_items jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_item jsonb;
  v_product public.products%rowtype;
  v_qty integer;
  v_subtotal numeric(12, 2) := 0;
  v_shipping_cost numeric(12, 2) := 0;
  v_total numeric(12, 2) := 0;
  v_order_id uuid;
  v_order public.orders%rowtype;
  v_free_shipping_threshold constant numeric := 150000; -- ARS, ajustable
  v_flat_shipping_rate constant numeric := 6000; -- ARS, ajustable
begin
  if p_delivery_method not in ('shipping', 'pickup') then
    raise exception 'Método de entrega inválido' using errcode = '22023';
  end if;

  if p_items is null or jsonb_array_length(p_items) = 0 then
    raise exception 'El carrito está vacío' using errcode = '22023';
  end if;

  if p_delivery_method = 'shipping' and (
      p_province is null or p_city is null or p_address is null or trim(p_address) = ''
     ) then
    raise exception 'Faltan datos de entrega' using errcode = '22023';
  end if;

  -- Bloquea las filas de producto involucradas para evitar condiciones de carrera
  -- (dos clientes comprando la última unidad al mismo tiempo).
  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_qty := (v_item ->> 'quantity')::integer;

    if v_qty is null or v_qty <= 0 then
      raise exception 'Cantidad inválida' using errcode = '22023';
    end if;

    select * into v_product
    from public.products
    where id = (v_item ->> 'product_id')::uuid
    for update;

    if not found then
      raise exception 'Producto no encontrado' using errcode = 'P0002';
    end if;

    if not v_product.active then
      raise exception 'El producto "%" ya no está disponible', v_product.name using errcode = '22023';
    end if;

    if v_product.stock < v_qty then
      raise exception 'Sin stock suficiente de "%": quedan % unidades', v_product.name, v_product.stock
        using errcode = '22023';
    end if;

    v_subtotal := v_subtotal + (v_product.price * v_qty);
  end loop;

  if p_delivery_method = 'shipping' then
    if v_subtotal >= v_free_shipping_threshold then
      v_shipping_cost := 0;
    else
      v_shipping_cost := v_flat_shipping_rate;
    end if;
  end if;

  v_total := v_subtotal + v_shipping_cost;

  insert into public.orders (
    user_id, customer_first_name, customer_last_name, customer_email, customer_phone,
    delivery_method, province, city, postal_code, address, address_number, address_extra,
    subtotal, shipping_cost, total, status, notes
  ) values (
    auth.uid(), p_customer_first_name, p_customer_last_name, p_customer_email, p_customer_phone,
    p_delivery_method, p_province, p_city, p_postal_code, p_address, p_address_number, p_address_extra,
    v_subtotal, v_shipping_cost, v_total, 'pendiente', p_notes
  )
  returning id into v_order_id;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_qty := (v_item ->> 'quantity')::integer;

    select * into v_product
    from public.products
    where id = (v_item ->> 'product_id')::uuid
    for update;

    insert into public.order_items (order_id, product_id, product_name, quantity, unit_price, subtotal)
    values (v_order_id, v_product.id, v_product.name, v_qty, v_product.price, v_product.price * v_qty);

    update public.products
    set stock = stock - v_qty
    where id = v_product.id;
  end loop;

  select * into v_order from public.orders where id = v_order_id;

  return jsonb_build_object(
    'order', to_jsonb(v_order),
    'items', (
      select jsonb_agg(to_jsonb(oi) order by oi.id)
      from public.order_items oi
      where oi.order_id = v_order_id
    )
  );
end;
$$;

grant execute on function public.place_order(
  text, text, text, text, text, text, text, text, text, text, text, text, jsonb
) to anon, authenticated;
