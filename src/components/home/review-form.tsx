"use client";

import { useActionState, useState } from "react";
import { Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/field";
import { cn } from "@/lib/utils/cn";
import { submitReview, type ReviewFormState } from "@/app/(site)/actions/reviews";

const initialState: ReviewFormState = { status: "idle" };

export function ReviewForm() {
  const [state, formAction, pending] = useActionState(submitReview, initialState);
  const [rating, setRating] = useState(5);

  return (
    <form action={formAction} className="flex flex-col gap-4 rounded-card border border-ink-100 bg-white p-6">
      <h3 className="font-display text-lg font-bold text-ink-900">Dejanos tu reseña</h3>

      <Field label="Tu nombre" htmlFor="authorName" required error={state.fieldErrors?.authorName}>
        <Input id="authorName" name="authorName" maxLength={80} required placeholder="Nombre y apellido" />
      </Field>

      <div className="flex flex-col gap-1.5">
        <span className="text-sm font-medium text-ink-700">Puntaje</span>
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setRating(value)}
              aria-label={`${value} estrellas`}
              className="p-0.5"
            >
              <Star
                className={cn(
                  "h-6 w-6 transition-colors",
                  value <= rating ? "fill-brand-500 text-brand-500" : "text-ink-200"
                )}
              />
            </button>
          ))}
        </div>
        <input type="hidden" name="rating" value={rating} />
      </div>

      <Field label="Tu comentario" htmlFor="comment" required error={state.fieldErrors?.comment}>
        <Textarea
          id="comment"
          name="comment"
          rows={3}
          maxLength={600}
          required
          placeholder="Contanos cómo fue tu experiencia"
        />
      </Field>

      <Button type="submit" disabled={pending} className="self-start">
        {pending ? "Enviando..." : "Enviar reseña"}
      </Button>

      {state.status === "success" && (
        <p className="text-sm font-medium text-emerald-600">{state.message}</p>
      )}
      {state.status === "error" && state.message && (
        <p className="text-sm font-medium text-red-600">{state.message}</p>
      )}
    </form>
  );
}
