import { CalendarDays, MapPin, MessageCircle, Phone, StickyNote, UserRound } from "lucide-react";
import Link from "next/link";
import { advanceJob } from "@/app/actions/jobs";
import { INSTALL_WINDOW_LABELS, INSTALL_WINDOWS, ORDER_STATUS_LABELS } from "@/lib/domain";
import { formatVisit } from "@/lib/format";
import { isWithinBounds, type DateBounds } from "@/lib/install-dates";
import type { OwnInstaller } from "@/lib/installers";
import { buttonStyles, fieldStyles } from "@/lib/styles";
import { ORDER_STATUS_ICONS } from "../domain-icons";

type Order = OwnInstaller["orders"][number];

/** What the list shows of a job. The panel passes full orders; the "how it works" miniature, an example. */
export type JobSummary = Pick<
  Order,
  | "id"
  | "code"
  | "status"
  | "customerName"
  | "address"
  | "postalCode"
  | "city"
  | "phone"
  | "contactChannel"
  | "preferredDate"
  | "installWindow"
  | "scheduledDate"
  | "scheduledWindow"
  | "notes"
> & { items: Pick<Order["items"][number], "quantity" | "productName">[] };

const detailIcon = "mt-0.5 size-4 shrink-0 text-mist-deep";
const detailLink = "underline-offset-4 hover:text-ink hover:underline";

/** wa.me wants the number with its country code and digits only. Phones are saved as 600… or +34600…. */
function whatsappUrl(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  return `https://wa.me/${digits.startsWith("34") && digits.length === 11 ? digits : `34${digits}`}`;
}

type JobsListProps = {
  jobs: JobSummary[];
  /** Days the technician can pick when confirming a date (from today, see scheduleDateBounds). */
  dateBounds: DateBounds;
};

export function JobsList({ jobs, dateBounds }: JobsListProps) {
  if (jobs.length === 0) {
    return <p className="text-sm text-ink-soft">Todavía no tienes trabajos asignados.</p>;
  }

  return (
    <ul className="flex flex-col gap-3">
      {jobs.map((job) => {
        const StatusIcon = ORDER_STATUS_ICONS[job.status];
        return (
          <li key={job.id} className="flex flex-col gap-4 rounded-2xl bg-field p-4 ring-1 ring-field-ring ring-inset">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <Link href={`/pedido/${job.code}`} className="font-medium underline-offset-4 hover:underline">
                {job.items.map((item) => `${item.quantity} × ${item.productName}`).join(", ")}
              </Link>
              <span className="flex items-center gap-1.5 text-sm text-mist-deep">
                <StatusIcon aria-hidden="true" className="size-4 shrink-0" />
                {ORDER_STATUS_LABELS[job.status]}
              </span>
            </div>
            <ul className="flex flex-col gap-2 text-sm text-ink-soft">
              <li className="flex gap-2.5">
                <UserRound aria-hidden="true" className={detailIcon} />
                {job.customerName}
              </li>
              <li className="flex gap-2.5">
                <MapPin aria-hidden="true" className={detailIcon} />
                {job.address}, {job.postalCode} {job.city}
              </li>
              {/* The customer chose how to agree the day: that way goes first. */}
              {job.contactChannel === "whatsapp" ? (
                <li className="flex gap-2.5">
                  <MessageCircle aria-hidden="true" className={detailIcon} />
                  <span>
                    Prefiere WhatsApp:{" "}
                    <a href={whatsappUrl(job.phone)} target="_blank" rel="noreferrer" className={detailLink}>
                      escribir a {job.phone}
                    </a>
                  </span>
                </li>
              ) : (
                <li className="flex gap-2.5">
                  <Phone aria-hidden="true" className={detailIcon} />
                  <span>
                    Prefiere llamada:{" "}
                    <a href={`tel:${job.phone}`} className={detailLink}>
                      {job.phone}
                    </a>
                  </span>
                </li>
              )}
              <li className="flex gap-2.5">
                <CalendarDays aria-hidden="true" className={detailIcon} />
                {formatVisit(job)}
              </li>
              {job.notes && (
                <li className="flex gap-2.5">
                  <StickyNote aria-hidden="true" className={detailIcon} />
                  Notas: {job.notes}
                </li>
              )}
            </ul>
            {job.status === "recibido" && (
              // The customer's preference comes filled in; the technician changes it if they agreed another day.
              <form action={advanceJob}>
                <input type="hidden" name="orderId" value={job.id} />
                <input type="hidden" name="step" value="programar" />
                <fieldset className="flex flex-col gap-3">
                  <legend className="mb-3 text-sm font-medium">Fecha acordada con el cliente</legend>
                  <div className="flex flex-wrap gap-3">
                    <input
                      type="date"
                      name="scheduledDate"
                      aria-label="Día de la instalación"
                      required
                      min={dateBounds.min}
                      max={dateBounds.max}
                      defaultValue={isWithinBounds(job.preferredDate, dateBounds) ? job.preferredDate : undefined}
                      className={`${fieldStyles} h-11 sm:w-44`}
                    />
                    {INSTALL_WINDOWS.map((window) => (
                      <label
                        key={window}
                        className="flex cursor-pointer items-center gap-3 rounded-xl bg-field px-4 py-3 text-sm ring-1 ring-field-ring ring-inset has-checked:ring-2 has-checked:ring-mist-deep"
                      >
                        <input
                          type="radio"
                          name="scheduledWindow"
                          value={window}
                          required
                          defaultChecked={window === job.installWindow}
                          className="size-4 accent-mist-deep"
                        />
                        {INSTALL_WINDOW_LABELS[window]}
                      </label>
                    ))}
                    <button type="submit" className={buttonStyles.glass}>
                      Confirmar fecha
                    </button>
                  </div>
                </fieldset>
              </form>
            )}
            {job.status === "instalacion_programada" && (
              <form action={advanceJob}>
                <input type="hidden" name="orderId" value={job.id} />
                <input type="hidden" name="step" value="instalado" />
                <button type="submit" className={buttonStyles.glass}>
                  Marcar como instalado
                </button>
              </form>
            )}
          </li>
        );
      })}
    </ul>
  );
}
