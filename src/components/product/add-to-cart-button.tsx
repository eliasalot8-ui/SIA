"use client";

import { useState } from "react";
import { Check, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/lib/cart/cart-store";

interface Props {
  product: {
    id: string;
    name: string;
    slug: string;
    price: number;
    image_url: string | null;
    stock: number;
  };
  quantity?: number;
  className?: string;
  size?: "sm" | "md" | "lg";
  fullWidth?: boolean;
}

export function AddToCartButton({ product, quantity = 1, className, size = "md", fullWidth }: Props) {
  const addItem = useCartStore((state) => state.addItem);
  const [justAdded, setJustAdded] = useState(false);

  const outOfStock = product.stock <= 0;

  function handleClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (outOfStock) return;

    addItem(
      {
        productId: product.id,
        name: product.name,
        slug: product.slug,
        price: product.price,
        imageUrl: product.image_url,
        stock: product.stock,
      },
      quantity
    );

    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1600);
  }

  return (
    <Button
      type="button"
      size={size}
      variant={outOfStock ? "outline" : "primary"}
      disabled={outOfStock}
      onClick={handleClick}
      fullWidth={fullWidth}
      className={className}
    >
      {outOfStock ? (
        "Sin stock"
      ) : justAdded ? (
        <>
          <Check className="h-4 w-4" />
          Agregado
        </>
      ) : (
        <>
          <ShoppingCart className="h-4 w-4" />
          Agregar
        </>
      )}
    </Button>
  );
}
