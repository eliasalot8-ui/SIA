import Image from "next/image";
import Link from "next/link";
import { Package } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { AddToCartButton } from "@/components/product/add-to-cart-button";
import { formatPrice, discountPercent } from "@/lib/utils/format";
import { stockLabel, stockTone } from "@/lib/utils/stock";
import type { ProductWithRelations } from "@/lib/types/database.types";

export function ProductCard({ product }: { product: ProductWithRelations }) {
  const discount = discountPercent(product.price, product.compare_at_price);
  const tone = stockTone(product.stock);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-card border border-ink-100 bg-white transition-shadow hover:shadow-lg hover:shadow-ink-900/5">
      <Link href={`/producto/${product.slug}`} className="relative block aspect-square bg-ink-50">
        {product.image_url ? (
          <Image
            src={product.image_url}
            alt={product.name}
            fill
            sizes="(min-width: 1024px) 22vw, (min-width: 640px) 33vw, 50vw"
            className="object-contain p-4 transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-ink-300">
            <Package className="h-12 w-12" />
          </div>
        )}

        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {discount > 0 && <Badge tone="brand">-{discount}%</Badge>}
          {product.featured && <Badge tone="ink">Destacado</Badge>}
        </div>

        {tone !== "ok" && (
          <div className="absolute right-3 top-3">
            <Badge tone={tone === "out" ? "neutral" : "warning"}>{stockLabel(product.stock)}</Badge>
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-2 p-4">
        {product.brand && (
          <span className="text-xs font-semibold uppercase tracking-wide text-ink-400">
            {product.brand.name}
          </span>
        )}

        <Link href={`/producto/${product.slug}`}>
          <h3 className="line-clamp-2 font-medium text-ink-900 transition-colors group-hover:text-brand-600">
            {product.name}
          </h3>
        </Link>

        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <div className="flex flex-col">
            {product.compare_at_price && product.compare_at_price > product.price && (
              <span className="text-xs text-ink-400 line-through">
                {formatPrice(product.compare_at_price)}
              </span>
            )}
            <span className="font-display text-lg font-bold text-ink-900">
              {formatPrice(product.price)}
            </span>
          </div>

          <AddToCartButton product={product} size="sm" />
        </div>
      </div>
    </article>
  );
}
