// Información pública y estática de SIA Agro Rafaela. No son datos de
// negocio dinámicos (eso vive en Supabase) sino datos institucionales
// del local, iguales para todos los visitantes.

export const siteConfig = {
  name: "SIA Agro Rafaela",
  legalName: "SIA · Repuestos Agrícolas & Herramientas",
  description:
    "Repuestos agrícolas, herramientas y motoimplementos en Rafaela. Distribuidor oficial de marcas líderes: STIHL, Husqvarna, SKF, Total y más.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://sia-agro.vercel.app",
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "5493401000000",
  contact: {
    phone: "+54 9 3401 00-0000",
    email: "contacto@siaagro.com.ar",
    address: "Bv. Roca 1650, Rafaela, Santa Fe",
    hours: "Lunes a viernes 8 a 12 y 15:30 a 19:30 · Sábados 8:30 a 12:30",
  },
  social: {
    instagram: "https://instagram.com/siaagro",
    facebook: "https://facebook.com/siaagro",
  },
  maps: {
    // Reemplazar por el embed real de Google Maps del local.
    embedUrl:
      "https://www.google.com/maps?q=Rafaela+Santa+Fe+Argentina&output=embed",
    directionsUrl: "https://maps.google.com/?q=SIA+Agro+Rafaela",
  },
  shipping: {
    flatRate: 6000,
    freeShippingThreshold: 150000,
  },
  media: {
    // Placeholders reales (SVG, en la marca de SIA) hasta que se
    // reemplacen por las fotos del local. Para poner las fotos reales:
    // 1) subir el archivo a public/images/store/ (ej. hero.jpg)
    // 2) cambiar acá la extensión/ruta.
    heroBackground: "/images/store/hero.svg",
    tiendaSection: "/images/store/tienda.svg",
  },
} as const;

export function buildWhatsAppUrl(message: string) {
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${siteConfig.whatsappNumber}?text=${encoded}`;
}
