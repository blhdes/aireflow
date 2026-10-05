import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { orders } from "@/db/schema";

/** Orders are personal data: never cache them. */
export async function getOrderByCode(code: string) {
  const order = await db.query.orders.findFirst({
    where: eq(orders.code, code),
    with: { items: true },
  });
  return order ?? null;
}

export type OrderWithItems = NonNullable<Awaited<ReturnType<typeof getOrderByCode>>>;
