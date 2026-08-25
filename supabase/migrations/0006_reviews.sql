-- SIA Agro Rafaela · E-commerce
-- 0006: reseñas de clientes (reales, moderadas por el admin antes de
-- publicarse — evita que la home muestre testimonios inventados).

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  author_name text not null check (char_length(trim(author_name)) between 2 and 80),
  rating smallint not null check (rating between 1 and 5),
  comment text not null check (char_length(trim(comment)) between 5 and 600),
  approved boolean not null default false,
  created_at timestamptz not null default now()
);

create index reviews_approved_idx on public.reviews (approved, created_at desc);

alter table public.reviews enable row level security;

create policy "reviews_select_approved_or_admin"
  on public.reviews for select
  using (approved = true or public.is_admin());

-- Cualquier visitante puede dejar una reseña, pero nace sin publicar
-- (approved=false) hasta que un admin la revise.
create policy "reviews_insert_public"
  on public.reviews for insert
  with check (approved = false);

create policy "reviews_update_admin"
  on public.reviews for update
  using (public.is_admin())
  with check (public.is_admin());

create policy "reviews_delete_admin"
  on public.reviews for delete
  using (public.is_admin());
