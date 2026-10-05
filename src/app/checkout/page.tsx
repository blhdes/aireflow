import type { Metadata } from "next";
import { Suspense } from "react";
import { CheckoutForm } from "@/components/checkout-form";
import { EmptyCart } from "@/components/empty-cart";
import { OrderSummary } from "@/components/order-summary";
import { getCartSummary } from "@/lib/cart";
import { installDateBounds } from "@/lib/install-dates";
import { servedProvincesText } from "@/lib/service-area";
import { container } from "@/lib/styles";

export const metadata: Metadata = { title: "Datos de instalación" };

export default function CheckoutPage() {
  return (
    <div className={`${container} flex flex-col gap-8 pt-14`}>
      <h1 className="text-4xl font-semibold tracking-tight">Datos de instalación</h1>
      <Suspense fallback={<div className="glass h-[40rem] rounded-3xl opacity-60" aria-hidden="true" />}>
        <CheckoutContents />
      </Suspense>
    </div>
  );
}

async function CheckoutContents() {
  // Reading the cart cookie makes this part per-request, so "today" is the real today.
  const cart = await getCartSummary();
  if (cart.lines.length === 0) return <EmptyCart />;

  const { min, max } = installDateBounds();

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_24rem] lg:items-start">
      <CheckoutForm minDate={min} maxDate={max} servedProvinces={servedProvincesText} />
      <OrderSummary cart={cart} showLines />
    </div>
  );
}
