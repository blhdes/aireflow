import { formatMonthYear } from "@/lib/format";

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

  return (
    <ul className="flex flex-col gap-6">
      {reviews.map((review) => (
        <li key={review.id} className="flex flex-col gap-1.5">
          <p className="flex flex-wrap items-baseline gap-x-3 text-sm">
            <span className="font-medium">{review.authorName}</span>
            <span className="text-mist-deep" aria-label={`${review.rating} de 5`}>
              {"★".repeat(review.rating)}
              <span className="text-ink-faint/50">{"★".repeat(5 - review.rating)}</span>
            </span>
            <span className="text-ink-faint">{formatMonthYear(review.createdAt)}</span>
            {review.isDemo && <span className="text-ink-faint">Reseña de demostración</span>}
          </p>
          <p className="text-sm text-pretty text-ink-soft">{review.comment}</p>
        </li>
      ))}
    </ul>
  );
}
