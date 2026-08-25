import type { NextConfig } from "next";

// Las imágenes de productos/marcas viven en Supabase Storage, cuyo
// hostname depende del proyecto (https://<ref>.supabase.co). Se
// permite cualquier subdominio *.supabase.co para no tener que tocar
// este archivo cada vez que cambie el proyecto de Supabase.
const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
};

export default nextConfig;
