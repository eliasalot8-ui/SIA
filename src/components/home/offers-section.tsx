import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { ProductGrid } from "@/components/catalog/product-grid";
import type { ProductWithRelations } from "@/lib/types/database.types";

export function OffersSection({ products }: { products: ProductWithRelations[] }) {
  if (products.length === 0) return null;

  return (
    <section className="bg-ink-900 py-14 sm:py-20">
      <Container className="flex flex-col gap-8">
        <SectionHeading
          eyebrow="Por tiempo limitado"
          title="Ofertas"
          description="Precios especiales en productos seleccionados."
          action={{ href: "/tienda?oferta=1", label: "Ver todas las ofertas" }}
          className="[&_h2]:text-white [&_p]:text-ink-300"
        />
        <ProductGrid products={products} />
      </Container>
    </section>
  );
}
