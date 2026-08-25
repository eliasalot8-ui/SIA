import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getProductBySlug, getRelatedProducts } from "@/lib/data/catalog";
import { Container } from "@/components/ui/container";
import { Badge } from "@/components/ui/badge";
import { Gallery } from "@/components/product/gallery";
import { PurchasePanel } from "@/components/product/purchase-panel";
import { ProductGrid } from "@/components/catalog/product-grid";
import { formatPrice, discountPercent } from "@/lib/utils/format";
import { stockLabel, stockTone } from "@/lib/utils/stock";
import { cn } from "@/lib/utils/cn";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const supabase = await createClient();
  const product = await getProductBySlug(supabase, slug);

  if (!product) return { title: "Producto no encontrado" };

  return {
    title: product.name,
    description: product.description ?? undefined,
  };
}

export default async function ProductoPage({ params }: { params: Params }) {
  const { slug } = await params;
  const supabase = await createClient();
  const product = await getProductBySlug(supabase, slug);

  if (!product) notFound();

  const related = await getRelatedProducts(supabase, product.category_id, product.id, 4);

  const images = [
    ...(product.image_url ? [product.image_url] : []),
    ...product.product_images
      .slice()
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((img) => img.url),
  ];

  const discount = discountPercent(product.price, product.compare_at_price);
  const tone = stockTone(product.stock);

  return (
    <Container className="flex flex-col gap-12 py-8 sm:py-12">
      <nav className="flex items-center gap-1.5 text-sm text-ink-400">
        <Link href="/" className="hover:text-brand-600">
          Inicio
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/tienda" className="hover:text-brand-600">
          Tienda
        </Link>
        {product.category && (
          <>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link href={`/tienda?categoria=${product.category.slug}`} className="hover:text-brand-600">
              {product.category.name}
            </Link>
          </>
        )}
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="truncate text-ink-600">{product.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
        <Gallery images={images} productName={product.name} />

        <div className="flex flex-col gap-5">
          {product.brand && (
            <Link
              href={`/tienda?marca=${product.brand.slug}`}
              className="w-fit text-xs font-semibold uppercase tracking-wide text-ink-400 hover:text-brand-600"
            >
              {product.brand.name}
            </Link>
          )}

          <h1 className="font-display text-2xl font-bold text-ink-900 sm:text-3xl">{product.name}</h1>

          <div className="flex flex-wrap items-center gap-3">
            {discount > 0 && <Badge tone="brand">-{discount}% OFF</Badge>}
            <Badge tone={tone === "out" ? "neutral" : tone === "low" ? "warning" : "success"}>
              {stockLabel(product.stock)}
            </Badge>
          </div>

          <div className="flex items-end gap-3">
            {product.compare_at_price && product.compare_at_price > product.price && (
              <span className="text-lg text-ink-400 line-through">
                {formatPrice(product.compare_at_price)}
              </span>
            )}
            <span className="font-display text-3xl font-bold text-ink-900">
              {formatPrice(product.price)}
            </span>
          </div>

          {product.description && (
            <p className="leading-relaxed text-ink-600">{product.description}</p>
          )}

          <hr className="border-ink-100" />

          <PurchasePanel product={product} />
        </div>
      </div>

      {related.length > 0 && (
        <div className={cn("flex flex-col gap-6 border-t border-ink-100 pt-10")}>
          <h2 className="font-display text-xl font-bold text-ink-900">También te puede interesar</h2>
          <ProductGrid products={related} />
        </div>
      )}
    </Container>
  );
}
