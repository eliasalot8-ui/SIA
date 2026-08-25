import { Star } from "lucide-react";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { ReviewForm } from "./review-form";
import { formatDate } from "@/lib/utils/format";
import type { Review } from "@/lib/types/database.types";

function Stars({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((value) => (
        <Star
          key={value}
          className={value <= rating ? "h-4 w-4 fill-brand-500 text-brand-500" : "h-4 w-4 text-ink-200"}
        />
      ))}
    </div>
  );
}

export function ReviewsSection({ reviews }: { reviews: Review[] }) {
  return (
    <section className="bg-ink-50/60 py-14 sm:py-20">
      <Container className="flex flex-col gap-8">
        <SectionHeading eyebrow="Clientes" title="Lo que dicen de nosotros" />

        <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
          {reviews.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {reviews.map((review) => (
                <div key={review.id} className="flex flex-col gap-3 rounded-card border border-ink-100 bg-white p-5">
                  <Stars rating={review.rating} />
                  <p className="text-sm leading-relaxed text-ink-700">“{review.comment}”</p>
                  <div className="mt-auto flex items-center justify-between text-xs text-ink-400">
                    <span className="font-semibold text-ink-600">{review.author_name}</span>
                    <span>{formatDate(review.created_at)}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-center justify-center rounded-card border border-dashed border-ink-200 bg-white p-10 text-center text-sm text-ink-400">
              Todavía no hay reseñas publicadas. ¡Sé el primero en dejar la tuya!
            </div>
          )}

          <ReviewForm />
        </div>
      </Container>
    </section>
  );
}
