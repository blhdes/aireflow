"use server";

import { inArray } from "drizzle-orm";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/db";
import { offers, orderItems, orders } from "@/db/schema";
import { getSession } from "@/lib/auth";
import { readCart, writeCart } from "@/lib/cart";
import { CHECKOUT_FIELDS, checkoutSchema, type CheckoutState } from "@/lib/checkout-schema";
import type { InstallerMode } from "@/lib/domain";
import { readFormValues } from "@/lib/form-state";
import { findInstallersFor, INSTALLERS_TAG } from "@/lib/installers";
import { generateOrderCode } from "@/lib/order-code";

/**
 * "automatico": the platform picks the best balanced match right now.
 * Otherwise the customer picked from the list, so it must still cover their area.
 * Null means nobody covers the area yet and the team assigns someone by hand.
 */
async function resolveInstaller(
  postalCode: string,
  mode: InstallerMode,
  chosenId: string | null,
): Promise<{ installerId: string | null } | { error: string }> {
  const candidates = await findInstallersFor(postalCode, mode);
  if (mode === "automatico" || !chosenId) return { installerId: candidates[0]?.id ?? null };
  if (!candidates.some((candidate) => candidate.id === chosenId)) {
    return { error: "El técnico elegido ya no está disponible en tu zona. Elige otro." };
  }
  return { installerId: chosenId };
}

export async function placeOrder(
  _previous: CheckoutState,
  formData: FormData,
): Promise<CheckoutState> {
  const session = await getSession();
  if (!session) return { message: "Tu sesión ha caducado. Vuelve a entrar para confirmar el pedido." };

  const values = readFormValues(formData, CHECKOUT_FIELDS);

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
  const installer = await resolveInstaller(order.postalCode, order.installerMode, order.installerId);
  if ("error" in installer) return { values, message: installer.error };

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
        contactChannel: order.contactChannel,
        notes: order.notes,
        equipmentCents,
        installCents,
        totalCents: equipmentCents + installCents,
        userId: session.user.id,
        installerId: installer.installerId,
        installerMode: order.installerMode,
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
  // The new job changes the technician's workload used by the automatic choice.
  if (installer.installerId) updateTag(INSTALLERS_TAG);
  redirect(`/pedido/${code}`);
}
