import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { AboutSection } from "@/components/home/about-section";
import { BrandsStrip } from "@/components/home/brands-strip";
import { LocationSection } from "@/components/home/location-section";
import { createClient } from "@/lib/supabase/server";
import { getBrands } from "@/lib/data/catalog";

export const metadata: Metadata = {
  title: "Nosotros",
  description: "Conocé la historia y el equipo de SIA Agro Rafaela.",
};

export default async function NosotrosPage() {
  const supabase = await createClient();
  const brands = await getBrands(supabase);

  return (
    <div className="flex flex-col">
      <Container className="flex flex-col gap-3 py-12 sm:py-16">
        <span className="text-xs font-bold uppercase tracking-[0.14em] text-brand-600">
          Nosotros
        </span>
        <h1 className="max-w-2xl font-display text-3xl font-bold text-ink-900 sm:text-4xl">
          Somos SIA Agro Rafaela: repuestos y herramientas con gente que sabe del campo.
        </h1>
      </Container>

      <AboutSection />
      <BrandsStrip brands={brands} />
      <LocationSection />
    </div>
  );
}
