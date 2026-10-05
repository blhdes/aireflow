import { Minus, Plus, Trash2 } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { updateCartQuantity } from "@/app/actions/cart";
import { EmptyCart } from "@/components/empty-cart";
import { OrderSummary } from "@/components/order-summary";
import { getCartSummary, MAX_QUANTITY, type CartLine } from "@/lib/cart";
import { formatEuros, pluralize } from "@/lib/format";
import { buttonStyles, container, eyebrow } from "@/lib/styles";

export const metadata: Metadata = { title: "Carrito" };

export default function CartPage() {
  return (
    <div className={`${container} flex flex-col gap-8 pt-14`}>
      <h1 className="text-4xl font-semibold tracking-tight">Tu carrito</h1>
      <Suspense fallback={<div className="glass h-64 rounded-3xl opacity-60" aria-hidden="true" />}>
        <CartContents />
      </Suspense>
    </div>
  );
}

async function CartContents() {
  const cart = await getCartSummary();
  if (cart.lines.length === 0) return <EmptyCart />;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_22rem] lg:items-start">
      <ul className="flex flex-col gap-3">
        {cart.lines.map((line) => (
          <CartLineRow key={line.offer.id} line={line} />
        ))}
      </ul>
      <OrderSummary cart={cart}>
        <Link href="/checkout" className={buttonStyles.primary}>
          Continuar
        </Link>
      </OrderSummary>
    </div>
  );
}

const stepperButton =
  "flex size-9 items-center justify-center rounded-full text-ink-soft transition-colors hover:bg-mist-wash hover:text-ink disabled:opacity-30";

function CartLineRow({ line }: { line: CartLine }) {
  const { product, offer, quantity } = line;
  const href = `/catalogo/${product.slug}`;
  const photo = product.images[0];

  return (
    <li className="glass flex flex-col gap-4 rounded-3xl p-3 sm:flex-row sm:items-center sm:gap-6">
      <Link href={href} className="overflow-hidden rounded-[1.25rem] bg-white sm:w-40">
        {photo && (
          <Image
            src={photo.src}
            alt={photo.alt}
            width={photo.width}
            height={photo.height}
            sizes="(min-width: 640px) 160px, 100vw"
            className="h-auto w-full"
          />
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-1 px-2 sm:px-0">
        <p className={eyebrow}>{product.brand}</p>
        <Link href={href} className="font-medium tracking-tight hover:underline">
          {product.name}
        </Link>
        <p className="text-sm text-ink-soft">
          {offer.provider.name} · instalación en {pluralize(offer.leadDays, "día", "días")}
        </p>
        <p className="text-xs text-ink-faint">
          Equipo {formatEuros(offer.priceCents)} + instalación {formatEuros(product.installCents)}
        </p>
      </div>

      <div className="flex items-center justify-between gap-6 px-2 pb-2 sm:flex-col sm:items-end sm:px-4 sm:pb-0">
        <p className="text-lg font-semibold tabular-nums">
          {formatEuros(line.equipmentCents + line.installCents)}
        </p>
        <form action={updateCartQuantity} className="flex items-center gap-3">
          <input type="hidden" name="offerId" value={offer.id} />
          <div className="glass flex items-center rounded-full p-0.5">
            <button
              type="submit"
              name="quantity"
              value={quantity - 1}
              aria-label="Quitar una unidad"
              className={stepperButton}
            >
              <Minus aria-hidden="true" className="size-4" />
            </button>
            <span className="w-6 text-center text-sm tabular-nums">{quantity}</span>
            <button
              type="submit"
              name="quantity"
              value={quantity + 1}
              disabled={quantity >= MAX_QUANTITY}
              aria-label="Añadir una unidad"
              className={stepperButton}
            >
              <Plus aria-hidden="true" className="size-4" />
            </button>
          </div>
          <button
            type="submit"
            name="quantity"
            value={0}
            className="inline-flex items-center gap-1.5 text-sm text-ink-faint underline-offset-4 hover:text-ink hover:underline"
          >
            <Trash2 aria-hidden="true" className="size-4" />
            Quitar
          </button>
        </form>
      </div>
    </li>
  );
}
