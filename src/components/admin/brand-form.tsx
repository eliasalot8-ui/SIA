"use client";

import { useActionState, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { ImageUploader } from "@/components/admin/image-uploader";
import { slugify } from "@/lib/utils/slugify";
import type { ActionResult } from "@/app/admin/actions/products";
import type { Brand } from "@/lib/types/database.types";

const initialState: ActionResult = { ok: false, message: "" };

export function BrandForm({
  action,
  brand,
  onDone,
}: {
  action: (prevState: ActionResult, formData: FormData) => Promise<ActionResult>;
  brand?: Brand;
  onDone: () => void;
}) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(action, initialState);
  const [name, setName] = useState(brand?.name ?? "");
  const [slug, setSlug] = useState(brand?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(brand));
  const [logoUrl, setLogoUrl] = useState<string[]>(brand?.logo_url ? [brand.logo_url] : []);

  if (state.ok && !pending) {
    router.refresh();
    onDone();
  }

  return (
    <form action={formAction} className="flex flex-col gap-4 rounded-card border border-ink-100 bg-white p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nombre" htmlFor="brand-name" required>
          <Input
            id="brand-name"
            name="name"
            required
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (!slugTouched) setSlug(slugify(e.target.value));
            }}
          />
        </Field>
        <Field label="Slug" htmlFor="brand-slug" required>
          <Input
            id="brand-slug"
            name="slug"
            required
            value={slug}
            onChange={(e) => {
              setSlug(slugify(e.target.value));
              setSlugTouched(true);
            }}
          />
        </Field>
      </div>

      <ImageUploader bucket="brand-logos" label="Logo" value={logoUrl} onChange={setLogoUrl} />
      <input type="hidden" name="logoUrl" value={logoUrl[0] ?? ""} />

      <label className="flex items-center gap-2.5 text-sm font-medium text-ink-700">
        <input type="checkbox" name="active" defaultChecked={brand?.active ?? true} className="h-4 w-4 accent-brand-500" />
        Activa (visible en la tienda)
      </label>

      {state.message && !state.ok && <p className="text-sm font-medium text-red-600">{state.message}</p>}

      <div className="flex gap-3">
        <Button type="submit" size="sm" disabled={pending}>
          {pending ? "Guardando..." : brand ? "Guardar cambios" : "Crear marca"}
        </Button>
        <Button type="button" size="sm" variant="ghost" onClick={onDone}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}
