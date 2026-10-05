import { formatMonthYear } from "@/lib/format";
import { Stars } from "./rating";

type ReviewItem = {
  id: string;
  authorName: string;
  rating: number;
  comment: string;
  createdAt: Date;
  isDemo: boolean;
};

export function ReviewsList({ reviews, empty }: { reviews: ReviewItem[]; empty: string }) {
  if (reviews.length === 0) return <p className="text-sm text-ink-soft">{empty}</p>;

  // When every review is a demo one, a single note replaces the label on each review.
  const allDemo = reviews.every((review) => review.isDemo);

  return (
    <div className="flex flex-col gap-6">
      {allDemo && <p className="text-xs text-ink-faint">Reseñas de demostración, no son de clientes reales.</p>}
      <ul className="flex flex-col gap-6">
        {reviews.map((review) => (
          <li key={review.id} className="flex flex-col gap-1.5">
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
              <span className="font-medium">{review.authorName}</span>
              <Stars rating={review.rating} />
              <span className="text-ink-faint">{formatMonthYear(review.createdAt)}</span>
              {review.isDemo && !allDemo && <span className="text-ink-faint">Reseña de demostración</span>}
            </p>
            <p className="text-sm text-pretty text-ink-soft">{review.comment}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
