-- SIA Agro Rafaela · E-commerce
-- 0004: Supabase Storage (imágenes de productos y logos de marcas)

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('product-images', 'product-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/avif']),
  ('brand-logos', 'brand-logos', true, 2097152, array['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'])
on conflict (id) do nothing;

-- Lectura pública (son imágenes de catálogo, deben verse sin login)
create policy "product_images_public_read"
  on storage.objects for select
  using (bucket_id = 'product-images');

create policy "brand_logos_public_read"
  on storage.objects for select
  using (bucket_id = 'brand-logos');

-- Escritura sólo para administradores autenticados
create policy "product_images_admin_write"
  on storage.objects for insert
  with check (bucket_id = 'product-images' and public.is_admin());

create policy "product_images_admin_update"
  on storage.objects for update
  using (bucket_id = 'product-images' and public.is_admin())
  with check (bucket_id = 'product-images' and public.is_admin());

create policy "product_images_admin_delete"
  on storage.objects for delete
  using (bucket_id = 'product-images' and public.is_admin());

create policy "brand_logos_admin_write"
  on storage.objects for insert
  with check (bucket_id = 'brand-logos' and public.is_admin());

create policy "brand_logos_admin_update"
  on storage.objects for update
  using (bucket_id = 'brand-logos' and public.is_admin())
  with check (bucket_id = 'brand-logos' and public.is_admin());

create policy "brand_logos_admin_delete"
  on storage.objects for delete
  using (bucket_id = 'brand-logos' and public.is_admin());
