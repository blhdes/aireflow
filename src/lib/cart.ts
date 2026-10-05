import "server-only";
import { cookies } from "next/headers";
import { z } from "zod";
import { getCatalog, type CatalogOffer, type CatalogProduct } from "./catalog";

// The cart lives in an httpOnly cookie: no account needed to buy.
// It only stores offer ids and quantities; prices always come from the database.

const CART_COOKIE = "aireflow_cart";
const CART_MAX_AGE_SECONDS = 60 * 60 * 24 * 30;
export const MAX_QUANTITY = 5;
export const MAX_CART_LINES = 20;

const cartSchema = z
  .array(
    z.object({
      offerId: z.string().min(1).max(120),
      quantity: z.number().int().min(1).max(MAX_QUANTITY),
    }),
  )
  .max(MAX_CART_LINES);

export type CartItem = z.infer<typeof cartSchema>[number];

function parseCartCookie(raw: string | undefined): CartItem[] {
  if (!raw) return [];

  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch (error) {
    console.error("[cart] Cart cookie is not valid JSON, starting with an empty cart", error);
    return [];
  }

  const parsed = cartSchema.safeParse(json);
  if (!parsed.success) {
    console.error("[cart] Cart cookie has an unexpected shape, starting with an empty cart", parsed.error.issues);
    return [];
  }
  return parsed.data;
}

export async function readCart(): Promise<CartItem[]> {
  const cookieStore = await cookies();
  return parseCartCookie(cookieStore.get(CART_COOKIE)?.value);
}

/** Only callable from Server Actions or Route Handlers. */
export async function writeCart(items: CartItem[]): Promise<void> {
  const cookieStore = await cookies();
  if (items.length === 0) {
    cookieStore.delete(CART_COOKIE);
    return;
  }
  cookieStore.set(CART_COOKIE, JSON.stringify(items), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: CART_MAX_AGE_SECONDS,
  });
}

export type CartLine = {
  product: CatalogProduct;
  offer: CatalogOffer;
  quantity: number;
  equipmentCents: number;
  installCents: number;
};

export type CartSummary = {
  lines: CartLine[];
  unitCount: number;
  equipmentCents: number;
  installCents: number;
  totalCents: number;
};

/** The cart with current prices. Lines whose offer no longer exists are dropped. */
export async function getCartSummary(): Promise<CartSummary> {
  const items = await readCart();
  const catalog = items.length > 0 ? await getCatalog() : [];

  const offersById = new Map(
    catalog.flatMap((product) => product.offers.map((offer) => [offer.id, { product, offer }] as const)),
  );

  const lines = items.flatMap((item): CartLine[] => {
    const match = offersById.get(item.offerId);
    if (!match) return [];
    return [
      {
        ...match,
        quantity: item.quantity,
        equipmentCents: match.offer.priceCents * item.quantity,
        installCents: match.product.installCents * item.quantity,
      },
    ];
  });

  const equipmentCents = lines.reduce((sum, line) => sum + line.equipmentCents, 0);
  const installCents = lines.reduce((sum, line) => sum + line.installCents, 0);

  return {
    lines,
    unitCount: lines.reduce((sum, line) => sum + line.quantity, 0),
    equipmentCents,
    installCents,
    totalCents: equipmentCents + installCents,
  };
}
