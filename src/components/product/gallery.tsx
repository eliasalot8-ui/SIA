"use client";

import Image from "next/image";
import { useState } from "react";
import { Package } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export function Gallery({
  images,
  productName,
}: {
  images: string[];
  productName: string;
}) {
  const [active, setActive] = useState(0);

  if (images.length === 0) {
    return (
      <div className="flex aspect-square items-center justify-center rounded-card bg-ink-50 text-ink-300">
        <Package className="h-16 w-16" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-square overflow-hidden rounded-card bg-ink-50">
        <Image
          src={images[active]}
          alt={productName}
          fill
          sizes="(min-width: 1024px) 44vw, 90vw"
          className="object-contain p-6"
          priority
        />
      </div>

      {images.length > 1 && (
        <div className="flex gap-2.5 overflow-x-auto scrollbar-thin">
          {images.map((src, idx) => (
            <button
              key={src + idx}
              type="button"
              onClick={() => setActive(idx)}
              className={cn(
                "relative h-16 w-16 shrink-0 overflow-hidden rounded-control border-2 bg-ink-50",
                idx === active ? "border-brand-500" : "border-transparent hover:border-ink-200"
              )}
            >
              <Image src={src} alt="" fill sizes="64px" className="object-contain p-1.5" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
