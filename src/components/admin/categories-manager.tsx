"use client";

import { useState, useTransition } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CategoryForm } from "@/components/admin/category-form";
import {
  createCategory,
  updateCategory,
  deleteCategory,
  toggleCategoryActive,
} from "@/app/admin/actions/categories";
import type { Category } from "@/lib/types/database.types";

export function CategoriesManager({ categories }: { categories: Category[] }) {
  const [mode, setMode] = useState<{ type: "none" } | { type: "create" } | { type: "edit"; category: Category }>({
    type: "none",
  });
  const [isPending, startTransition] = useTransition();

  function handleDelete(category: Category) {
    if (!confirm(`¿Eliminar la categoría "${category.name}"?`)) return;
    startTransition(() => deleteCategory(category.id));
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <p className="text-sm text-ink-500">{categories.length} categorías</p>
        {mode.type === "none" && (
          <Button size="sm" onClick={() => setMode({ type: "create" })}>
            <Plus className="h-4 w-4" />
            Nueva categoría
          </Button>
        )}
      </div>

      {mode.type === "create" && (
        <CategoryForm action={createCategory} onDone={() => setMode({ type: "none" })} />
      )}
      {mode.type === "edit" && (
        <CategoryForm
          action={updateCategory.bind(null, mode.category.id)}
          category={mode.category}
          onDone={() => setMode({ type: "none" })}
        />
      )}

      <div className="overflow-x-auto rounded-card border border-ink-100 bg-white">
        <table className="w-full min-w-[560px] text-sm">
          <thead>
            <tr className="border-b border-ink-100 text-left text-xs font-semibold uppercase tracking-wide text-ink-400">
              <th className="p-4">Nombre</th>
              <th className="p-4">Slug</th>
              <th className="p-4">Estado</th>
              <th className="p-4 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink-100">
            {categories.map((category) => (
              <tr key={category.id}>
                <td className="p-4 font-medium text-ink-900">{category.name}</td>
                <td className="p-4 text-ink-500">{category.slug}</td>
                <td className="p-4">
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => startTransition(() => toggleCategoryActive(category.id, !category.active))}
                  >
                    <Badge tone={category.active ? "success" : "neutral"}>
                      {category.active ? "Activa" : "Inactiva"}
                    </Badge>
                  </button>
                </td>
                <td className="p-4">
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setMode({ type: "edit", category })}
                      className="rounded-control p-2 text-ink-500 hover:bg-ink-50 hover:text-brand-600"
                      aria-label="Editar"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleDelete(category)}
                      className="rounded-control p-2 text-ink-500 hover:bg-red-50 hover:text-red-600"
                      aria-label="Eliminar"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
