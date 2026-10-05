"use client";

import { useActionState, type ReactNode } from "react";
import { placeOrder } from "@/app/actions/checkout";
import type { CheckoutField, CheckoutState } from "@/lib/checkout-schema";
import { INSTALL_WINDOW_LABELS, INSTALL_WINDOWS } from "@/lib/domain";
import { buttonStyles, eyebrow, fieldStyles } from "@/lib/styles";

const initialState: CheckoutState = {};

type CheckoutFormProps = {
  minDate: string;
  maxDate: string;
  servedProvinces: string;
};

export function CheckoutForm({ minDate, maxDate, servedProvinces }: CheckoutFormProps) {
  const [state, formAction, pending] = useActionState(placeOrder, initialState);

  // After a failed submit React resets the form, so inputs are refilled from state.
  const value = (field: CheckoutField) => state.values?.[field] ?? "";
  const error = (field: CheckoutField) => state.errors?.[field]?.[0];

  /** Shared props for a text control: id, styles, saved value and error wiring. */
  const control = (field: CheckoutField, { multiline = false } = {}) => ({
    id: field,
    name: field,
    defaultValue: value(field),
    className: `${fieldStyles} ${multiline ? "py-3" : "h-11"}`,
    "aria-invalid": error(field) ? true : undefined,
    "aria-describedby": error(field) ? `${field}-error` : undefined,
  });

  return (
    <form action={formAction} className="glass flex flex-col gap-10 rounded-3xl p-6 sm:p-8">
      {state.message && (
        <p role="alert" className="rounded-2xl bg-mist-wash px-4 py-3 text-sm">
          {state.message}
        </p>
      )}

      <FormSection title="Contacto">
        <Field label="Nombre y apellidos" name="name" error={error("name")}>
          <input {...control("name")} autoComplete="name" required />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Email" name="email" error={error("email")}>
            <input {...control("email")} type="email" autoComplete="email" required />
          </Field>
          <Field label="Teléfono" name="phone" error={error("phone")}>
            <input {...control("phone")} type="tel" autoComplete="tel" required />
          </Field>
        </div>
      </FormSection>

      <FormSection title="Dirección de instalación" hint={`Instalamos en ${servedProvinces}.`}>
        <Field label="Calle, número y piso" name="address" error={error("address")}>
          <input {...control("address")} autoComplete="street-address" required />
        </Field>
        <div className="grid gap-5 sm:grid-cols-[10rem_1fr]">
          <Field label="Código postal" name="postalCode" error={error("postalCode")}>
            <input
              {...control("postalCode")}
              inputMode="numeric"
              autoComplete="postal-code"
              maxLength={5}
              required
            />
          </Field>
          <Field label="Población" name="city" error={error("city")}>
            <input {...control("city")} autoComplete="address-level2" required />
          </Field>
        </div>
      </FormSection>

      <FormSection title="Cuándo te va bien" hint="Te llamamos para confirmar la fecha exacta.">
        <Field label="Fecha preferida" name="preferredDate" error={error("preferredDate")}>
          <input {...control("preferredDate")} type="date" min={minDate} max={maxDate} required />
        </Field>
        <fieldset aria-describedby={error("installWindow") ? "installWindow-error" : undefined}>
          <legend className="mb-2 text-sm font-medium">Franja horaria</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {INSTALL_WINDOWS.map((window, index) => (
              <label
                key={window}
                className="flex cursor-pointer items-center gap-3 rounded-xl bg-field px-4 py-3 text-sm ring-1 ring-field-ring ring-inset has-checked:ring-2 has-checked:ring-mist-deep"
              >
                <input
                  type="radio"
                  name="installWindow"
                  value={window}
                  required
                  defaultChecked={value("installWindow") ? value("installWindow") === window : index === 0}
                  className="size-4 accent-mist-deep"
                />
                {INSTALL_WINDOW_LABELS[window]}
              </label>
            ))}
          </div>
          <FieldError id="installWindow-error" message={error("installWindow")} />
        </fieldset>
      </FormSection>

      <FormSection title="Notas para el técnico">
        <Field label="Opcional" name="notes" error={error("notes")}>
          <textarea
            {...control("notes", { multiline: true })}
            rows={3}
            maxLength={500}
            placeholder="Ej.: tercer piso sin ascensor, la unidad exterior irá en el balcón."
          />
        </Field>
      </FormSection>

      <div className="flex flex-col gap-5">
        <label className="flex items-start gap-3 text-sm text-ink-soft">
          <input
            type="checkbox"
            name="acceptTerms"
            required
            defaultChecked={value("acceptTerms") === "on"}
            aria-describedby={error("acceptTerms") ? "acceptTerms-error" : undefined}
            className="mt-0.5 size-4 accent-mist-deep"
          />
          <span>
            Acepto que Aireflow use mis datos para gestionar el pedido, la instalación y el seguimiento
            del equipo.
          </span>
        </label>
        <FieldError id="acceptTerms-error" message={error("acceptTerms")} />

        <button type="submit" disabled={pending} className={`${buttonStyles.primary} sm:self-start`}>
          {pending ? "Enviando pedido…" : "Confirmar pedido"}
        </button>
        <p className="text-xs text-ink-faint">
          No cobramos nada ahora. Te llamamos para confirmar la fecha y después te enviamos el pago.
        </p>
      </div>
    </form>
  );
}

function FormSection({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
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

type FieldProps = {
  label: string;
  name: CheckoutField;
  error?: string;
  children: ReactNode;
};

function Field({ label, name, error, children }: FieldProps) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={name} className="text-sm font-medium">
        {label}
      </label>
      {children}
      <FieldError id={`${name}-error`} message={error} />
    </div>
  );
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="text-sm text-[#b4645a]">
      {message}
    </p>
  );
}
