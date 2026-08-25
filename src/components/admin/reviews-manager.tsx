"use client";

import { useTransition } from "react";
import { Star, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { setReviewApproved, deleteReview } from "@/app/admin/actions/reviews";
import { formatDate } from "@/lib/utils/format";
import type { Review } from "@/lib/types/database.types";

export function ReviewsManager({ reviews }: { reviews: Review[] }) {
  const [isPending, startTransition] = useTransition();

  if (reviews.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-card border border-dashed border-ink-200 py-16 text-center">
        <Star className="h-8 w-8 text-ink-300" />
        <p className="text-sm text-ink-500">Todavía no hay reseñas.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {reviews.map((review) => (
        <div key={review.id} className="flex flex-col gap-3 rounded-card border border-ink-100 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <p className="font-medium text-ink-900">{review.author_name}</p>
              <Badge tone={review.approved ? "success" : "warning"}>
                {review.approved ? "Publicada" : "Pendiente"}
              </Badge>
            </div>
            <div className="mt-1 flex gap-0.5">
              {[1, 2, 3, 4, 5].map((v) => (
                <Star key={v} className={v <= review.rating ? "h-3.5 w-3.5 fill-brand-500 text-brand-500" : "h-3.5 w-3.5 text-ink-200"} />
              ))}
            </div>
            <p className="mt-1 text-sm text-ink-600">{review.comment}</p>
            <p className="mt-1 text-xs text-ink-400">{formatDate(review.created_at)}</p>
          </div>

          <div className="flex gap-2">
            <Button
              size="sm"
              variant={review.approved ? "outline" : "primary"}
              disabled={isPending}
              onClick={() => startTransition(() => setReviewApproved(review.id, !review.approved))}
            >
              {review.approved ? "Ocultar" : "Publicar"}
            </Button>
            <button
              type="button"
              disabled={isPending}
              onClick={() => {
                if (confirm("¿Eliminar esta reseña?")) startTransition(() => deleteReview(review.id));
              }}
              className="rounded-control p-2 text-ink-500 hover:bg-red-50 hover:text-red-600"
              aria-label="Eliminar"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
