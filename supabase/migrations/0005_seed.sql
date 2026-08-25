-- SIA Agro Rafaela · E-commerce
-- 0005: datos iniciales reales (categorías y marcas del local).
-- NO se cargan productos de ejemplo: el catálogo lo carga el
-- administrador desde /admin con datos reales.

insert into public.categories (name, slug, sort_order) values
  ('Motosierras y Motoguadañas', 'motosierras-motoguadanas', 1),
  ('Bombas y Fumigación', 'bombas-fumigacion', 2),
  ('Repuestos Agrícolas', 'repuestos-agricolas', 3),
  ('Herramientas', 'herramientas', 4),
  ('Aceites y Lubricantes', 'aceites-lubricantes', 5),
  ('Baterías', 'baterias', 6),
  ('Indumentaria y Seguridad', 'indumentaria-seguridad', 7),
  ('Accesorios y Repuestos', 'accesorios-repuestos', 8)
on conflict (slug) do nothing;

insert into public.brands (name, slug, sort_order) values
  ('STIHL', 'stihl', 1),
  ('Husqvarna', 'husqvarna', 2),
  ('SKF', 'skf', 3),
  ('Total', 'total', 4),
  ('Terra Trac', 'terra-trac', 5),
  ('PoulanPro', 'poulanpro', 6),
  ('ARAG', 'arag', 7),
  ('Bremen', 'bremen', 8),
  ('UMI Agro', 'umi-agro', 9),
  ('Fleetguard', 'fleetguard', 10),
  ('Tromen', 'tromen', 11),
  ('Sideral', 'sideral', 12),
  ('Willard', 'willard', 13)
on conflict (slug) do nothing;
