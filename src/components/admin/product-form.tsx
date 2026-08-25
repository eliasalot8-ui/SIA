"use client";

import { useActionState, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { ImageUploader } from "@/components/admin/image-uploader";
import { slugify } from "@/lib/utils/slugify";
import type { ActionResult } from "@/app/admin/actions/products";
import type { Brand, Category, ProductWithRelations } from "@/lib/types/database.types";

const initialState: ActionResult = { ok: false, message: "" };

export function ProductForm({
  action,
  categories,
  brands,
  product,
}: {
  action: (prevState: ActionResult, formData: FormData) => Promise<ActionResult>;
  categories: Category[];
  brands: Brand[];
  product?: ProductWithRelations;
}) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(action, initialState);

  const [name, setName] = useState(product?.name ?? "");
  const [slug, setSlug] = useState(product?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(product));
  const [imageUrl, setImageUrl] = useState<string[]>(product?.image_url ? [product.image_url] : []);
  const [galleryUrls, setGalleryUrls] = useState<string[]>(
    product?.product_images?.map((img) => img.url) ?? []
  );

  if (state.ok && !pending) {
    router.push("/admin/productos");
    router.refresh();
  }

  return (
    <form action={formAction} className="flex flex-col gap-6">
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="flex flex-col gap-4 rounded-card border border-ink-100 bg-white p-6">
          <Field label="Nombre" htmlFor="name" required error={state.fieldErrors?.name}>
            <Input
              id="name"
              name="name"
              required
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (!slugTouched) setSlug(slugify(e.target.value));
              }}
            />
          </Field>

          <Field label="Slug (URL)" htmlFor="slug" required error={state.fieldErrors?.slug}>
            <Input
              id="slug"
              name="slug"
              required
              value={slug}
              onChange={(e) => {
                setSlug(slugify(e.target.value));
                setSlugTouched(true);
              }}
            />
          </Field>

          <Field label="Descripción" htmlFor="description" error={state.fieldErrors?.description}>
            <Textarea id="description" name="description" rows={5} defaultValue={product?.description ?? ""} />
          </Field>

          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Precio" htmlFor="price" required error={state.fieldErrors?.price}>
              <Input id="price" name="price" type="number" min={0} step="0.01" required defaultValue={product?.price ?? ""} />
            </Field>
            <Field label="Precio anterior" htmlFor="compareAtPrice" error={state.fieldErrors?.compareAtPrice}>
              <Input
                id="compareAtPrice"
                name="compareAtPrice"
                type="number"
                min={0}
                step="0.01"
                defaultValue={product?.compare_at_price ?? ""}
              />
            </Field>
            <Field label="Stock" htmlFor="stock" required error={state.fieldErrors?.stock}>
              <Input id="stock" name="stock" type="number" min={0} step="1" required defaultValue={product?.stock ?? 0} />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Categoría" htmlFor="categoryId">
              <Select id="categoryId" name="categoryId" defaultValue={product?.category_id ?? ""}>
                <option value="">Sin categoría</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Marca" htmlFor="brandId">
              <Select id="brandId" name="brandId" defaultValue={product?.brand_id ?? ""}>
                <option value="">Sin marca</option>
                {brands.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
        </div>

        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-4 rounded-card border border-ink-100 bg-white p-6">
            <ImageUploader
              bucket="product-images"
              label="Imagen principal"
              value={imageUrl}
              onChange={setImageUrl}
            />
            <input type="hidden" name="imageUrl" value={imageUrl[0] ?? ""} />

            <ImageUploader
              bucket="product-images"
              label="Galería adicional"
              value={galleryUrls}
              onChange={setGalleryUrls}
              multiple
            />
            {galleryUrls.map((url) => (
              <input key={url} type="hidden" name="galleryUrls" value={url} />
            ))}
          </div>

          <div className="flex flex-col gap-3 rounded-card border border-ink-100 bg-white p-6">
            <label className="flex items-center gap-2.5 text-sm font-medium text-ink-700">
              <input type="checkbox" name="active" defaultChecked={product?.active ?? true} className="h-4 w-4 accent-brand-500" />
              Producto activo (visible en la tienda)
            </label>
            <label className="flex items-center gap-2.5 text-sm font-medium text-ink-700">
              <input type="checkbox" name="featured" defaultChecked={product?.featured ?? false} className="h-4 w-4 accent-brand-500" />
              Producto destacado
            </label>
            <label className="flex items-center gap-2.5 text-sm font-medium text-ink-700">
              <input type="checkbox" name="onSale" defaultChecked={product?.on_sale ?? false} className="h-4 w-4 accent-brand-500" />
              En oferta
            </label>
          </div>
        </div>
      </div>

      {state.message && !state.ok && (
        <p className="text-sm font-medium text-red-600">{state.message}</p>
      )}

      <div className="flex gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? "Guardando..." : product ? "Guardar cambios" : "Crear producto"}
        </Button>
        <Button type="button" variant="ghost" onClick={() => router.push("/admin/productos")}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}
