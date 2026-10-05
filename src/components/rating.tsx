import { Star } from "lucide-react";
import { formatRating, pluralize } from "@/lib/format";

/** "★ 4,8 (23 reseñas)". Installers without reviews are shown as new, not as zero. */
export function Rating({ rating, count }: { rating: number | null; count: number }) {
  if (rating === null || count === 0) {
    return <span className="text-sm text-ink-faint">Sin reseñas todavía</span>;
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-sm">
      <Star aria-hidden="true" className="size-4 fill-current text-mist-deep" />
      <span className="font-medium tabular-nums">
        {formatRating(rating)}
        <span className="sr-only"> de 5</span>
      </span>
      <span className="text-ink-faint">({pluralize(count, "reseña", "reseñas")})</span>
    </span>
  );
}

/** Five stars, filled up to the score. Used next to each review. */
export function Stars({ rating }: { rating: number }) {
  return (
    <span role="img" aria-label={`${rating} de 5`} className="inline-flex gap-0.5">
      {[1, 2, 3, 4, 5].map((value) => (
        <Star
          key={value}
          aria-hidden="true"
          className={`size-3.5 ${value <= rating ? "fill-current text-mist-deep" : "text-ink-faint/50"}`}
        />
      ))}
    </span>
  );
}
