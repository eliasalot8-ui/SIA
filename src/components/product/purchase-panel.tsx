"use client";

import { useState } from "react";
import { MessageCircle } from "lucide-react";
import { QuantitySelector } from "./quantity-selector";
import { AddToCartButton } from "./add-to-cart-button";
import { LinkButton } from "@/components/ui/button";
import { buildWhatsAppUrl } from "@/lib/config/site";
import type { ProductWithRelations } from "@/lib/types/database.types";

export function PurchasePanel({ product }: { product: ProductWithRelations }) {
  const [quantity, setQuantity] = useState(1);
  const outOfStock = product.stock <= 0;

  const whatsappUrl = buildWhatsAppUrl(
    `Hola SIA Agro, estoy interesado en ${product.name}.`
  );

  return (
    <div className="flex flex-col gap-4">
      {!outOfStock && (
        <div className="flex items-center gap-4">
          <span className="text-sm font-medium text-ink-700">Cantidad</span>
          <QuantitySelector value={quantity} max={product.stock} onChange={setQuantity} />
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row">
        <AddToCartButton product={product} quantity={quantity} size="lg" fullWidth />
        <LinkButton href={whatsappUrl} target="_blank" variant="outline" size="lg" fullWidth>
          <MessageCircle className="h-4 w-4" />
          Consultar por WhatsApp
        </LinkButton>
      </div>
    </div>
  );
}
