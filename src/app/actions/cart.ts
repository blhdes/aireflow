"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { MAX_CART_LINES, MAX_QUANTITY, readCart, writeCart } from "@/lib/cart";
import { getCatalog } from "@/lib/catalog";

const offerIdSchema = z.string().min(1).max(120);

export async function addToCart(formData: FormData): Promise<void> {
  const parsed = offerIdSchema.safeParse(formData.get("offerId"));
  if (!parsed.success) throw new Error("addToCart: missing or invalid offerId");
  const offerId = parsed.data;

  const catalog = await getCatalog();
  const offer = catalog.flatMap((product) => product.offers).find((item) => item.id === offerId);
  if (!offer) throw new Error(`addToCart: offer "${offerId}" does not exist`);
  if (offer.stock <= 0) throw new Error(`addToCart: offer "${offerId}" is out of stock`);

  const items = await readCart();
  const existing = items.find((item) => item.offerId === offerId);
  if (!existing && items.length >= MAX_CART_LINES) {
    throw new Error(`addToCart: cart already has ${MAX_CART_LINES} lines`);
  }

  const next = existing
    ? items.map((item) =>
        item.offerId === offerId
          ? { ...item, quantity: Math.min(item.quantity + 1, MAX_QUANTITY) }
          : item,
      )
    : [...items, { offerId, quantity: 1 }];

  await writeCart(next);
  redirect("/carrito");
}

const quantitySchema = z.object({
  offerId: offerIdSchema,
  quantity: z.coerce.number().int().min(0).max(MAX_QUANTITY),
});

/** Quantity 0 removes the line. */
export async function updateCartQuantity(formData: FormData): Promise<void> {
  const parsed = quantitySchema.safeParse({
    offerId: formData.get("offerId"),
    quantity: formData.get("quantity"),
  });
  if (!parsed.success) {
    throw new Error(`updateCartQuantity: invalid input (${parsed.error.message})`);
  }
  const { offerId, quantity } = parsed.data;

  const items = await readCart();
  const next =
    quantity === 0
      ? items.filter((item) => item.offerId !== offerId)
      : items.map((item) => (item.offerId === offerId ? { ...item, quantity } : item));

  await writeCart(next);
}
