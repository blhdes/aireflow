import "server-only";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { orders } from "@/db/schema";

/** Orders are personal data: never cache them. */
export async function getOrderByCode(code: string) {
  const order = await db.query.orders.findFirst({
    where: eq(orders.code, code),
    with: {
      items: true,
      review: true,
      installer: {
        columns: {
          id: true,
          userId: true,
          slug: true,
          kind: true,
          businessName: true,
          avatarKey: true,
          baseCity: true,
          phone: true,
        },
      },
    },
  });
  return order ?? null;
}

export type OrderWithItems = NonNullable<Awaited<ReturnType<typeof getOrderByCode>>>;

export async function getOrdersForUser(userId: string) {
  return db.query.orders.findMany({
    where: eq(orders.userId, userId),
    orderBy: [desc(orders.createdAt)],
    with: { items: true },
  });
}
