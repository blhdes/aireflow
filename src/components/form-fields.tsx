import type { ReactNode } from "react";
import type { FormState } from "@/lib/form-state";
import { eyebrow, fieldStyles } from "@/lib/styles";

const ERROR_TEXT = "text-sm text-[#b4645a]";

/**
 * Props for a text input or textarea: id, styles, saved value and error wiring.
 * `idPrefix` keeps ids unique when the same form appears twice on a page (a miniature of it).
 */
export function controlProps<Field extends string>(
  state: FormState<Field>,
  field: Field,
  options: { multiline?: boolean; fallback?: string; idPrefix?: string } = {},
) {
  const error = state.errors?.[field]?.[0];
  const id = `${options.idPrefix ?? ""}${field}`;
  return {
    id,
    name: field,
    defaultValue: state.values?.[field] ?? options.fallback ?? "",
    className: `${fieldStyles} ${options.multiline ? "py-3" : "h-11"}`,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${id}-error` : undefined,
  };
}

export function fieldError<Field extends string>(state: FormState<Field>, field: Field) {
  return state.errors?.[field]?.[0];
}

export function Field({
  label,
  name,
  id = name,
  error,
  hint,
  children,
}: {
  label: string;
  name: string;
  /** The control's id when it isn't just the name (see `idPrefix` in controlProps). */
  id?: string;
  error?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      {children}
      {hint && !error && <p className="text-xs text-ink-faint">{hint}</p>}
      <FieldError id={`${id}-error`} message={error} />
    </div>
  );
}

export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className={ERROR_TEXT}>
      {message}
    </p>
  );
}

export function FormSection({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <fieldset className="flex flex-col gap-5">
      <legend className="mb-5 flex flex-col gap-1">
        <span className={eyebrow}>{title}</span>
        {hint && <span className="text-sm text-ink-soft">{hint}</span>}
      </legend>
      {children}
    </fieldset>
  );
}

/** Banner for the form-level message or a success confirmation. */
export function FormNotice<Field extends string>({ state }: { state: FormState<Field> }) {
  if (state.message) {
    return (
      <p role="alert" className="rounded-2xl bg-mist-wash px-4 py-3 text-sm">
        {state.message}
      </p>
    );
  }
  if (state.success) {
    return (
      <p role="status" className="rounded-2xl bg-mist-wash px-4 py-3 text-sm text-ink">
        {state.success}
      </p>
    );
  }
  return null;
}
