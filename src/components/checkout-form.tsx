"use client";

import { useActionState, useState } from "react";
import { placeOrder } from "@/app/actions/checkout";
import type { CheckoutState } from "@/lib/checkout-schema";
import {
  CONTACT_CHANNEL_LABELS,
  CONTACT_CHANNELS,
  INSTALL_WINDOW_LABELS,
  INSTALL_WINDOWS,
  INSTALLER_MODES,
} from "@/lib/domain";
import { buttonStyles } from "@/lib/styles";
import { controlProps, Field, FieldError, fieldError, FormNotice, FormSection } from "./form-fields";
import { InstallerPicker } from "./installer-picker";

const initialState: CheckoutState = {};

type CheckoutFormProps = {
  minDate: string;
  maxDate: string;
  servedProvinces: string;
  /** Prefilled from the customer's account. */
  defaults: { name: string; email: string };
};

export function CheckoutForm({ minDate, maxDate, servedProvinces, defaults }: CheckoutFormProps) {
  const [state, formAction, pending] = useActionState(placeOrder, initialState);
  // The technician list depends on the postal code, so we follow what's typed.
  const [postalCode, setPostalCode] = useState(state.values?.postalCode ?? "");
  const value = (field: "installWindow" | "contactChannel" | "acceptTerms" | "installerMode" | "installerId") =>
    state.values?.[field] ?? "";
  const savedMode = INSTALLER_MODES.find((mode) => mode === value("installerMode")) ?? "automatico";

  return (
    <form action={formAction} className="glass flex flex-col gap-10 rounded-3xl p-6 sm:p-8">
      <FormNotice state={state} />

      <FormSection title="Contacto">
        <Field label="Nombre y apellidos" name="name" error={fieldError(state, "name")}>
          <input {...controlProps(state, "name", { fallback: defaults.name })} autoComplete="name" required />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Email" name="email" error={fieldError(state, "email")}>
            <input
              {...controlProps(state, "email", { fallback: defaults.email })}
              type="email"
              autoComplete="email"
              required
            />
          </Field>
          <Field label="Teléfono" name="phone" error={fieldError(state, "phone")}>
            <input {...controlProps(state, "phone")} type="tel" autoComplete="tel" required />
          </Field>
        </div>
      </FormSection>

      <FormSection title="Dirección de instalación" hint={`Instalamos en ${servedProvinces}.`}>
        <Field label="Calle, número y piso" name="address" error={fieldError(state, "address")}>
          <input {...controlProps(state, "address")} autoComplete="street-address" required />
        </Field>
        <div className="grid gap-5 sm:grid-cols-[10rem_1fr]">
          <Field label="Código postal" name="postalCode" error={fieldError(state, "postalCode")}>
            <input
              {...controlProps(state, "postalCode")}
              onChange={(event) => setPostalCode(event.target.value.trim())}
              inputMode="numeric"
              autoComplete="postal-code"
              maxLength={5}
              required
            />
          </Field>
          <Field label="Población" name="city" error={fieldError(state, "city")}>
            <input {...controlProps(state, "city")} autoComplete="address-level2" required />
          </Field>
        </div>
      </FormSection>

      <InstallerPicker
        postalCode={postalCode}
        defaultMode={savedMode}
        defaultInstallerId={value("installerId")}
      />

      <FormSection title="Cuándo te va bien" hint="Te contactamos para confirmar la fecha exacta.">
        <Field label="Fecha preferida" name="preferredDate" error={fieldError(state, "preferredDate")}>
          <input {...controlProps(state, "preferredDate")} type="date" min={minDate} max={maxDate} required />
        </Field>
        <fieldset aria-describedby={fieldError(state, "installWindow") ? "installWindow-error" : undefined}>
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
          <FieldError id="installWindow-error" message={fieldError(state, "installWindow")} />
        </fieldset>
        <fieldset aria-describedby={fieldError(state, "contactChannel") ? "contactChannel-error" : undefined}>
          <legend className="mb-2 text-sm font-medium">Cómo cerramos la fecha</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {CONTACT_CHANNELS.map((channel, index) => (
              <label
                key={channel}
                className="flex cursor-pointer items-center gap-3 rounded-xl bg-field px-4 py-3 text-sm ring-1 ring-field-ring ring-inset has-checked:ring-2 has-checked:ring-mist-deep"
              >
                <input
                  type="radio"
                  name="contactChannel"
                  value={channel}
                  required
                  defaultChecked={value("contactChannel") ? value("contactChannel") === channel : index === 0}
                  className="size-4 accent-mist-deep"
                />
                {CONTACT_CHANNEL_LABELS[channel]}
              </label>
            ))}
          </div>
          <FieldError id="contactChannel-error" message={fieldError(state, "contactChannel")} />
        </fieldset>
      </FormSection>

      <FormSection title="Notas para el técnico">
        <Field label="Opcional" name="notes" error={fieldError(state, "notes")}>
          <textarea
            {...controlProps(state, "notes", { multiline: true })}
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
            aria-describedby={fieldError(state, "acceptTerms") ? "acceptTerms-error" : undefined}
            className="mt-0.5 size-4 accent-mist-deep"
          />
          <span>
            Acepto que Aireflow use mis datos para gestionar el pedido, la instalación y el seguimiento
            del equipo.
          </span>
        </label>
        <FieldError id="acceptTerms-error" message={fieldError(state, "acceptTerms")} />

        <button type="submit" disabled={pending} className={`${buttonStyles.primary} sm:self-start`}>
          {pending ? "Enviando pedido…" : "Confirmar pedido"}
        </button>
        <p className="text-xs text-ink-faint">
          No cobramos nada ahora. Pagas cuando hayamos cerrado la fecha, con tarjeta, Apple Pay, Google Pay, PayPal, Bizum o a plazos.
        </p>
      </div>
    </form>
  );
}
