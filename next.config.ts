import type { NextConfig } from "next";

// Las imágenes de productos/marcas viven en Supabase Storage, cuyo
// hostname depende del proyecto (https://<ref>.supabase.co). Se
// permite cualquier subdominio *.supabase.co para no tener que tocar
// este archivo cada vez que cambie el proyecto de Supabase.
//
// commons.wikimedia.org se permite además porque los logos reales de
// marca cargados en el seed (0005_seed.sql) apuntan ahí — son SVG
// oficiales de dominio público/uso de marca (STIHL, Husqvarna, SKF,
// Total, PoulanPro). Como son SVG, se habilita dangerouslyAllowSVG con
// una CSP estricta para el visor de imágenes, tal como recomienda Next.js.
const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
      {
        protocol: "https",
        hostname: "commons.wikimedia.org",
        pathname: "/wiki/Special:FilePath/**",
      },
    ],
    dangerouslyAllowSVG: true,
    contentDispositionType: "attachment",
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
};

export default nextConfig;
