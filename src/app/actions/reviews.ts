"use server";

import { eq } from "drizzle-orm";
import { updateTag } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { orders, reviews } from "@/db/schema";
import { getSession } from "@/lib/auth";
import { readFormValues } from "@/lib/form-state";
import { INSTALLERS_TAG } from "@/lib/installers";
import { REVIEW_FIELDS, reviewSchema, type ReviewState } from "@/lib/review-schema";

/** "Laura Pérez Gil" is published as "Laura P." */
function publicName(fullName: string): string {
  const [first = "Cliente", second] = fullName.trim().split(/\s+/);
  return second ? `${first} ${second.charAt(0).toUpperCase()}.` : first;
}

export async function submitReview(_previous: ReviewState, formData: FormData): Promise<ReviewState> {
  const session = await getSession();
  if (!session) return { message: "Tu sesión ha caducado. Vuelve a entrar." };

  const values = readFormValues(formData, REVIEW_FIELDS);
  const parsed = reviewSchema.safeParse(values);
  if (!parsed.success) {
    return { values, errors: z.flattenError(parsed.error).fieldErrors };
  }

  const order = await db.query.orders.findFirst({
    where: eq(orders.id, parsed.data.orderId),
    with: { review: true },
  });
  // Only the customer of a finished installation can review its technician, once.
  const canReview =
    order &&
    order.userId === session.user.id &&
    order.installerId &&
    (order.status === "instalado" || order.status === "en_seguimiento") &&
    !order.review;
  if (!canReview || !order.installerId) {
    return { message: "Este pedido no admite reseñas ahora mismo." };
  }

  await db.insert(reviews).values({
    id: crypto.randomUUID(),
    installerId: order.installerId,
    orderId: order.id,
    authorName: publicName(order.customerName),
    rating: parsed.data.rating,
    comment: parsed.data.comment,
    createdAt: new Date(),
  });

  updateTag(INSTALLERS_TAG);
  return { success: "Gracias por tu reseña." };
}
