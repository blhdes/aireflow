import Image from "next/image";

// Official acceptance marks, saved unchanged from each brand's own download page (sources in
// the vault, Aireflow/decisions). Never redraw or recolor them. Some files carry their clear
// space inside, so negative margins line the visible marks up; `max-w-none` keeps those from
// shrinking to the trimmed box.

type Mark = { src: string; alt: string; width: number; height: number; className?: string };

/** Cards and phone wallets on top, then PayPal, Bizum and pay-later; each row centered. */
const MARK_ROWS: Mark[][] = [
  [
    { src: "/payments/visa.png", alt: "Visa", width: 61, height: 20 },
    { src: "/payments/mastercard-symbol.svg", alt: "Mastercard", width: 59, height: 42, className: "-mx-[7px] -my-[7px]" },
    { src: "/payments/amex.svg", alt: "American Express", width: 46, height: 46, className: "-m-[6px]" },
    { src: "/payments/apple-pay-mark.svg", alt: "Apple Pay", width: 50, height: 32 },
    { src: "/payments/google-pay-mark.svg", alt: "Google Pay", width: 87, height: 59, className: "-m-[13.5px]" },
  ],
  [
    { src: "/payments/paypal.svg", alt: "PayPal", width: 78, height: 22 },
    { src: "/payments/bizum.png", alt: "Bizum", width: 97, height: 44, className: "-mx-[9px] -my-[11px]" },
    { src: "/payments/klarna-badge.svg", alt: "Klarna", width: 69, height: 30 },
  ],
];

/**
 * How the customer can pay, as the payment step will offer it. "sm" is for a narrow column
 * (checkout): the same layout drawn smaller with CSS zoom, aligned to the left.
 */
export function PaymentMarks({ size = "md" }: { size?: "md" | "sm" }) {
  const small = size === "sm";
  return (
    <div
      role="list"
      aria-label="Formas de pago"
      style={small ? { zoom: 0.7 } : undefined}
      className={`flex flex-col gap-7 ${small ? "items-start" : "items-center"}`}
    >
      {MARK_ROWS.map((row) => (
        <div
          key={row[0].alt}
          className={`flex flex-wrap items-center gap-x-7 gap-y-6 ${small ? "justify-start" : "justify-center"}`}
        >
          {row.map((mark) => (
            <span key={mark.alt} role="listitem" className="flex">
              <Image
                src={mark.src}
                alt={mark.alt}
                width={mark.width}
                height={mark.height}
                className={`max-w-none ${mark.className ?? ""}`}
              />
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}
