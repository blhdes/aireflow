import { eyebrow } from "@/lib/styles";
import { ReviewForm } from "./review-form";

type OrderReviewCardProps = {
  orderId: string;
  installerName: string;
  /** The review already left for this order, if any. */
  review: { rating: number; comment: string } | null;
};

/** Once installed, the customer rates the technician here, once per order. */
export function OrderReviewCard({ orderId, installerName, review }: OrderReviewCardProps) {
  return (
    <section className="glass flex flex-col gap-4 rounded-3xl p-6 sm:p-8">
      <h2 className={eyebrow}>Tu reseña</h2>
      {review ? (
        <p className="text-sm text-ink-soft">
          Gracias por valorar la instalación: {review.rating} de 5. «{review.comment}»
        </p>
      ) : (
        <ReviewForm orderId={orderId} installerName={installerName} />
      )}
    </section>
  );
}
