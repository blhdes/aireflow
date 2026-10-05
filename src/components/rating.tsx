import { formatRating, pluralize } from "@/lib/format";

/** "★ 4,8 (23 reseñas)". Installers without reviews are shown as new, not as zero. */
export function Rating({ rating, count }: { rating: number | null; count: number }) {
  if (rating === null || count === 0) {
    return <span className="text-sm text-ink-faint">Sin reseñas todavía</span>;
  }
  return (
    <span className="inline-flex items-baseline gap-1.5 text-sm">
      <span aria-hidden="true" className="text-mist-deep">
        ★
      </span>
      <span className="font-medium tabular-nums">
        {formatRating(rating)}
        <span className="sr-only"> de 5</span>
      </span>
      <span className="text-ink-faint">({pluralize(count, "reseña", "reseñas")})</span>
    </span>
  );
}
