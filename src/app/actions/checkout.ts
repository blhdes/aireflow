"use server";

import { inArray } from "drizzle-orm";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/db";
import { offers, orderItems, orders } from "@/db/schema";
import { readCart, writeCart } from "@/lib/cart";
import {
  CHECKOUT_FIELDS,
  checkoutSchema,
  type CheckoutField,
  type CheckoutState,
} from "@/lib/checkout-schema";
import { generateOrderCode } from "@/lib/order-code";

function readValues(formData: FormData): Record<CheckoutField, string> {
  const entries = CHECKOUT_FIELDS.map((field) => [field, String(formData.get(field) ?? "")] as const);
  return Object.fromEntries(entries) as Record<CheckoutField, string>;
}

export async function placeOrder(
  _previous: CheckoutState,
  formData: FormData,
): Promise<CheckoutState> {
  const values = readValues(formData);

  const parsed = checkoutSchema.safeParse(values);
  if (!parsed.success) {
    return {
      values,
      errors: z.flattenError(parsed.error).fieldErrors,
      message: "Revisa los campos marcados.",
    };
  }

  const items = await readCart();
  if (items.length === 0) return { values, message: "Tu carrito está vacío." };

  // Prices come straight from the database here, never from the cached catalog.
  const rows = await db.query.offers.findMany({
    where: inArray(
      offers.id,
      items.map((item) => item.offerId),
    ),
    with: { product: true, provider: true },
  });
  const offersById = new Map(rows.map((row) => [row.id, row]));

  const lines = items.flatMap((item) => {
    const offer = offersById.get(item.offerId);
    return offer && offer.stock > 0 ? [{ offer, quantity: item.quantity }] : [];
  });
  if (lines.length !== items.length) {
    return {
      values,
      message: "Algún equipo de tu carrito ya no está disponible. Revisa el carrito antes de continuar.",
    };
  }

  const equipmentCents = lines.reduce((sum, { offer, quantity }) => sum + offer.priceCents * quantity, 0);
  const installCents = lines.reduce(
    (sum, { offer, quantity }) => sum + offer.product.installCents * quantity,
    0,
  );

  const order = parsed.data;
  const orderId = crypto.randomUUID();
  const code = generateOrderCode();

  try {
    await db.batch([
      db.insert(orders).values({
        id: orderId,
        code,
        createdAt: new Date(),
        customerName: order.name,
        email: order.email,
        phone: order.phone,
        address: order.address,
        postalCode: order.postalCode,
        city: order.city,
        preferredDate: order.preferredDate,
        installWindow: order.installWindow,
        notes: order.notes,
        equipmentCents,
        installCents,
        totalCents: equipmentCents + installCents,
      }),
      db.insert(orderItems).values(
        lines.map(({ offer, quantity }) => ({
          orderId,
          productId: offer.productId,
          providerId: offer.providerId,
          offerId: offer.id,
          productName: `${offer.product.brand} ${offer.product.name}`,
          providerName: offer.provider.name,
          unitPriceCents: offer.priceCents,
          unitInstallCents: offer.product.installCents,
          quantity,
        })),
      ),
    ]);
  } catch (error) {
    console.error(`[checkout] Could not save order ${code}`, error);
    return {
      values,
      message: "No hemos podido guardar tu pedido. Inténtalo de nuevo en unos minutos.",
    };
  }

  await writeCart([]);
  redirect(`/pedido/${code}`);
}
