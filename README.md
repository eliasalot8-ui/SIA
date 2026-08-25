# SIA Agro Rafaela — E-commerce

E-commerce real (no una landing) para SIA Agro Rafaela: catálogo, stock,
carrito, checkout, pedidos y panel administrativo, todo sobre Supabase.

## Stack

- **Next.js 16** (App Router, TypeScript) — SSR para catálogo/producto,
  Server Actions para todas las mutaciones del panel admin.
- **Supabase** — Postgres + Auth + Storage + Row Level Security.
- **Tailwind CSS v4** — con la paleta de marca de SIA (`brand-*`, ver
  `src/app/globals.css`).
- **Zustand** — carrito persistido en `localStorage`.
- **Zod** — validación de formularios (checkout, productos, etc).
- Pensado para desplegarse en **Vercel**.

## Puesta en marcha

### 1. Crear el proyecto en Supabase

1. Creá un proyecto nuevo en [supabase.com](https://supabase.com).
2. En **SQL Editor**, ejecutá en orden los archivos de
   `supabase/migrations/`:
   - `0001_schema.sql` — tablas
   - `0002_functions.sql` — funciones (`place_order`, `is_admin`, triggers)
   - `0003_rls.sql` — políticas de seguridad
   - `0004_storage.sql` — buckets de imágenes (`product-images`, `brand-logos`)
   - `0005_seed.sql` — categorías y marcas reales del local (sin productos de ejemplo)
   - `0006_reviews.sql` — reseñas de clientes

### 2. Variables de entorno

Copiá `.env.local.example` a `.env.local` y completá con los datos de
**Project Settings → API** de tu proyecto Supabase:

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
NEXT_PUBLIC_WHATSAPP_NUMBER=
```

`SUPABASE_SERVICE_ROLE_KEY` nunca se usa en el navegador ni se expone
al cliente — sólo está disponible para código de servidor
(`src/lib/supabase/admin.ts`, protegido con `import "server-only"`).

### 3. Crear el primer usuario administrador

1. Registrate normalmente desde `/identificarse` (o creá el usuario
   desde el dashboard de Supabase → Authentication).
2. En el SQL Editor de Supabase, promovelo a admin:
   ```sql
   update public.profiles set role = 'admin' where email = 'tu-email@ejemplo.com';
   ```
3. Ingresá a `/admin/login` con ese usuario.

### 4. Correr en local

```bash
npm install
npm run dev
```

### 5. Desplegar en Vercel

1. Importá el repo en Vercel.
2. Cargá las mismas variables de entorno del paso 2 en **Project
   Settings → Environment Variables**.
3. Deploy. No hace falta configuración adicional: `next.config.ts` ya
   permite imágenes servidas desde `*.supabase.co`.

## Fotos del local

El hero de portada y la sección "Sobre SIA" usan por ahora
placeholders vectoriales con la paleta de marca
(`public/images/store/hero.svg` y `tienda.svg`) porque las fotos
reales no se pudieron descargar automáticamente del chat. Para
ponerlas:

1. Subí las fotos reales a `public/images/store/` (por ejemplo
   `hero.jpg` y `tienda.jpg`).
2. Actualizá las dos rutas en `src/lib/config/site.ts` (`media.heroBackground`
   y `media.tiendaSection`).

El logo del header/footer es una recreación en SVG/CSS de la grilla +
"SIA" (ver `src/components/layout/logo.tsx`); si en algún momento
quieren usar el archivo de logo oficial en alta resolución, ese es el
único componente a tocar.

## Seguridad

- **RLS en todo**: ninguna tabla es escribible por un usuario común.
  Sólo `is_admin() = true` (columna `profiles.role`) puede
  crear/editar/borrar productos, categorías, marcas o cambiar el
  estado de un pedido.
- **Los pedidos nunca se crean por INSERT directo.** Se crean a
  través del RPC `place_order()` (`SECURITY DEFINER`), que recalcula
  precios y valida stock leyendo la tabla `products` en el momento de
  la compra — nunca confía en el precio/stock que mande el cliente.
  El stock se descuenta atómicamente dentro de la misma transacción
  (con `FOR UPDATE`, para evitar vender la misma última unidad dos
  veces en simultáneo).
- **Panel admin protegido dos veces**: el `proxy.ts` (middleware)
  exige sesión para cualquier ruta `/admin/*`, y el layout de
  `/admin/(protected)` además verifica `role = 'admin'` contra la
  base antes de renderizar nada. Cada Server Action de escritura
  vuelve a llamar `requireAdmin()` por las dudas.
- **Nunca se usa la service role key en el navegador.**

## Estructura

```
src/
  app/
    (site)/          tienda pública (home, tienda, producto, carrito, checkout...)
    admin/            panel administrativo (login + rutas protegidas)
  components/
    home/ catalog/ product/ cart/ checkout/ admin/ layout/ ui/
  lib/
    supabase/         clientes (browser/server/admin) + middleware de sesión
    data/              queries de lectura (catálogo, admin)
    types/             tipos de la base (database.types.ts)
    validation/        esquemas zod
    cart/              store de carrito (zustand + localStorage)
supabase/
  migrations/          SQL: esquema, funciones, RLS, storage, seed
```

## Qué falta para producción completa

- **Pagos online**: el checkout genera el pedido con estado
  `pendiente`; falta integrar un proveedor de pagos (ej. Mercado
  Pago) — quedó explícitamente para una siguiente etapa, tal como se
  pidió.
- **Notificaciones por email** al cliente/admin cuando entra un
  pedido (hoy el admin lo ve en `/admin/pedidos`).
- Fotos reales del local (ver sección de arriba).
