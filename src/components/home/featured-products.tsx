import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { ProductGrid } from "@/components/catalog/product-grid";
import type { ProductWithRelations } from "@/lib/types/database.types";

export function FeaturedProducts({ products }: { products: ProductWithRelations[] }) {
  if (products.length === 0) return null;

  return (
    <section className="py-14 sm:py-20">
      <Container className="flex flex-col gap-8">
        <SectionHeading
          eyebrow="Lo más elegido"
          title="Productos destacados"
          description="Los repuestos y herramientas que más buscan nuestros clientes."
          action={{ href: "/tienda?destacado=1", label: "Ver todos" }}
        />
        <ProductGrid products={products} />
      </Container>
    </section>
  );
}
