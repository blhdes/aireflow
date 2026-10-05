import { z } from "zod";
import type { FormState } from "./form-state";

export const REVIEW_FIELDS = ["orderId", "rating", "comment"] as const;
export type ReviewState = FormState<(typeof REVIEW_FIELDS)[number]>;

export const reviewSchema = z.object({
  orderId: z.string().min(1).max(64),
  rating: z.coerce
    .number("Elige una puntuación.")
    .int("Elige una puntuación.")
    .min(1, "Elige una puntuación.")
    .max(5, "Elige una puntuación."),
  comment: z
    .string()
    .trim()
    .min(10, "Cuéntanos algo más (mínimo 10 caracteres).")
    .max(600, "Máximo 600 caracteres."),
});
