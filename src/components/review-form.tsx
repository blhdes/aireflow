"use client";

import { Star } from "lucide-react";
import { useActionState } from "react";
import { submitReview } from "@/app/actions/reviews";
import type { ReviewState } from "@/lib/review-schema";
import { buttonStyles } from "@/lib/styles";
import { controlProps, Field, FieldError, fieldError, FormNotice } from "./form-fields";

const initialState: ReviewState = {};
const SCORES = [1, 2, 3, 4, 5] as const;

export function ReviewForm({ orderId, installerName }: { orderId: string; installerName: string }) {
  const [state, action, pending] = useActionState(submitReview, initialState);
  if (state.success) return <FormNotice state={state} />;

  return (
    <form action={action} className="flex flex-col gap-5">
      <FormNotice state={state} />
      <input type="hidden" name="orderId" value={orderId} />
      <fieldset aria-describedby={fieldError(state, "rating") ? "rating-error" : undefined}>
        <legend className="mb-2 text-sm font-medium">¿Qué nota le das a {installerName}?</legend>
        <div className="flex flex-wrap gap-2">
          {SCORES.map((score) => (
            <label
              key={score}
              className="flex cursor-pointer items-center gap-1.5 rounded-xl bg-field px-4 py-2 text-sm ring-1 ring-field-ring ring-inset has-checked:ring-2 has-checked:ring-mist-deep"
            >
              <input
                type="radio"
                name="rating"
                value={score}
                required
                defaultChecked={state.values?.rating === String(score)}
                className="sr-only"
              />
              <Star aria-hidden="true" className="size-4 fill-current text-mist-deep" />
              {score}
            </label>
          ))}
        </div>
        <FieldError id="rating-error" message={fieldError(state, "rating")} />
      </fieldset>
      <Field label="Tu opinión" name="comment" error={fieldError(state, "comment")}>
        <textarea
          {...controlProps(state, "comment", { multiline: true })}
          rows={3}
          maxLength={600}
          placeholder="Puntualidad, limpieza, cómo explicó el funcionamiento del equipo…"
        />
      </Field>
      <button type="submit" disabled={pending} className={`${buttonStyles.primary} self-start`}>
        {pending ? "Publicando…" : "Publicar reseña"}
      </button>
    </form>
  );
}
