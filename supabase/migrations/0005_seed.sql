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

-- Logos oficiales reales (Wikimedia Commons, enlace estable vía
-- Special:FilePath). Las marcas sin logo confirmado ahí quedan sin
-- logo_url: la tienda ya maneja ese caso mostrando el nombre en texto,
-- y el admin puede subir el logo real cuando lo tenga a mano.
insert into public.brands (name, slug, sort_order, logo_url) values
  ('STIHL', 'stihl', 1, 'https://commons.wikimedia.org/wiki/Special:FilePath/Stihl_Logo.svg'),
  ('Husqvarna', 'husqvarna', 2, 'https://commons.wikimedia.org/wiki/Special:FilePath/Husqvarna_logo.svg'),
  ('SKF', 'skf', 3, 'https://commons.wikimedia.org/wiki/Special:FilePath/SKF_logo.svg'),
  ('Total', 'total', 4, 'https://commons.wikimedia.org/wiki/Special:FilePath/TotalEnergies_wordmark_(2021-present).svg'),
  ('Terra Trac', 'terra-trac', 5, null),
  ('PoulanPro', 'poulanpro', 6, 'https://commons.wikimedia.org/wiki/Special:FilePath/Poulan_logo.svg'),
  ('ARAG', 'arag', 7, null),
  ('Bremen', 'bremen', 8, null),
  ('UMI Agro', 'umi-agro', 9, null),
  ('Fleetguard', 'fleetguard', 10, null),
  ('Tromen', 'tromen', 11, null),
  ('Sideral', 'sideral', 12, null),
  ('Willard', 'willard', 13, null)
on conflict (slug) do nothing;

-- Por si esta migración se corrió antes de agregar los logos: refuerza
-- el logo_url en las marcas ya insertadas que todavía no tengan uno.
update public.brands set logo_url = 'https://commons.wikimedia.org/wiki/Special:FilePath/Stihl_Logo.svg' where slug = 'stihl' and logo_url is null;
update public.brands set logo_url = 'https://commons.wikimedia.org/wiki/Special:FilePath/Husqvarna_logo.svg' where slug = 'husqvarna' and logo_url is null;
update public.brands set logo_url = 'https://commons.wikimedia.org/wiki/Special:FilePath/SKF_logo.svg' where slug = 'skf' and logo_url is null;
update public.brands set logo_url = 'https://commons.wikimedia.org/wiki/Special:FilePath/TotalEnergies_wordmark_(2021-present).svg' where slug = 'total' and logo_url is null;
update public.brands set logo_url = 'https://commons.wikimedia.org/wiki/Special:FilePath/Poulan_logo.svg' where slug = 'poulanpro' and logo_url is null;
