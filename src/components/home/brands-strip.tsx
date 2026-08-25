import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import type { Brand } from "@/lib/types/database.types";

export function BrandsStrip({ brands }: { brands: Brand[] }) {
  if (brands.length === 0) return null;

  return (
    <section className="border-y border-ink-100 bg-ink-50/60 py-14 sm:py-16">
      <Container className="flex flex-col gap-8">
        <SectionHeading eyebrow="Distribuidor oficial" title="Marcas que trabajamos" />

        <div className="flex flex-wrap items-center gap-3 sm:gap-4">
          {brands.map((brand) => (
            <Link
              key={brand.id}
              href={`/tienda?marca=${brand.slug}`}
              className="flex h-16 min-w-[9rem] flex-1 items-center justify-center rounded-card border border-ink-100 bg-white px-5 grayscale transition-all hover:grayscale-0 hover:border-brand-200 hover:shadow-md sm:flex-none sm:basis-[calc(16.66%-1rem)]"
            >
              {brand.logo_url ? (
                <Image
                  src={brand.logo_url}
                  alt={brand.name}
                  width={110}
                  height={40}
                  className="max-h-9 w-auto object-contain"
                />
              ) : (
                <span className="font-display text-sm font-bold uppercase tracking-wide text-ink-700">
                  {brand.name}
                </span>
              )}
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}
