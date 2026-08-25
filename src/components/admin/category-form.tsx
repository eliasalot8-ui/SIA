"use client";

import { useActionState, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/field";
import { slugify } from "@/lib/utils/slugify";
import type { ActionResult } from "@/app/admin/actions/products";
import type { Category } from "@/lib/types/database.types";

const initialState: ActionResult = { ok: false, message: "" };

export function CategoryForm({
  action,
  category,
  onDone,
}: {
  action: (prevState: ActionResult, formData: FormData) => Promise<ActionResult>;
  category?: Category;
  onDone: () => void;
}) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(action, initialState);
  const [name, setName] = useState(category?.name ?? "");
  const [slug, setSlug] = useState(category?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(category));

  if (state.ok && !pending) {
    router.refresh();
    onDone();
  }

  return (
    <form action={formAction} className="flex flex-col gap-4 rounded-card border border-ink-100 bg-white p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nombre" htmlFor="cat-name" required>
          <Input
            id="cat-name"
            name="name"
            required
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (!slugTouched) setSlug(slugify(e.target.value));
            }}
          />
        </Field>
        <Field label="Slug" htmlFor="cat-slug" required>
          <Input
            id="cat-slug"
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

      <Field label="Descripción" htmlFor="cat-description">
        <Textarea id="cat-description" name="description" rows={2} defaultValue={category?.description ?? ""} />
      </Field>

      <label className="flex items-center gap-2.5 text-sm font-medium text-ink-700">
        <input type="checkbox" name="active" defaultChecked={category?.active ?? true} className="h-4 w-4 accent-brand-500" />
        Activa (visible en la tienda)
      </label>

      {state.message && !state.ok && <p className="text-sm font-medium text-red-600">{state.message}</p>}

      <div className="flex gap-3">
        <Button type="submit" size="sm" disabled={pending}>
          {pending ? "Guardando..." : category ? "Guardar cambios" : "Crear categoría"}
        </Button>
        <Button type="button" size="sm" variant="ghost" onClick={onDone}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}
