import { CalendarDays, MapPin, Phone, StickyNote, UserRound } from "lucide-react";
import Link from "next/link";
import { advanceJob } from "@/app/actions/installers";
import { INSTALL_WINDOW_LABELS, ORDER_STATUS_COPY } from "@/lib/domain";
import { formatIsoDate } from "@/lib/format";
import type { OwnInstaller } from "@/lib/installers";
import { buttonStyles } from "@/lib/styles";
import { ORDER_STATUS_ICONS } from "../domain-icons";

type Job = OwnInstaller["orders"][number];

/** The next step the technician can confirm for a job, if any. */
const NEXT_STEP: Partial<Record<Job["status"], { step: "programar" | "instalado"; label: string }>> = {
  recibido: { step: "programar", label: "Fecha confirmada con el cliente" },
  instalacion_programada: { step: "instalado", label: "Marcar como instalado" },
};

const detailIcon = "mt-0.5 size-4 shrink-0 text-mist-deep";

export function JobsList({ jobs }: { jobs: Job[] }) {
  if (jobs.length === 0) {
    return <p className="text-sm text-ink-soft">Todavía no tienes trabajos asignados.</p>;
  }

  return (
    <ul className="flex flex-col gap-3">
      {jobs.map((job) => {
        const next = NEXT_STEP[job.status];
        const StatusIcon = ORDER_STATUS_ICONS[job.status];
        return (
          <li key={job.id} className="flex flex-col gap-4 rounded-2xl bg-field p-4 ring-1 ring-field-ring ring-inset">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <Link href={`/pedido/${job.code}`} className="font-medium underline-offset-4 hover:underline">
                {job.items.map((item) => `${item.quantity} × ${item.productName}`).join(", ")}
              </Link>
              <span className="flex items-center gap-1.5 text-sm text-mist-deep">
                <StatusIcon aria-hidden="true" className="size-4 shrink-0" />
                {ORDER_STATUS_COPY[job.status].label}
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
              <li className="flex gap-2.5">
                <Phone aria-hidden="true" className={detailIcon} />
                <a href={`tel:${job.phone}`} className="underline-offset-4 hover:text-ink hover:underline">
                  {job.phone}
                </a>
              </li>
              <li className="flex gap-2.5">
                <CalendarDays aria-hidden="true" className={detailIcon} />
                Preferencia: {formatIsoDate(job.preferredDate)},{" "}
                {INSTALL_WINDOW_LABELS[job.installWindow].toLowerCase()}
              </li>
              {job.notes && (
                <li className="flex gap-2.5">
                  <StickyNote aria-hidden="true" className={detailIcon} />
                  Notas: {job.notes}
                </li>
              )}
            </ul>
            {next && (
              <form action={advanceJob}>
                <input type="hidden" name="orderId" value={job.id} />
                <input type="hidden" name="step" value={next.step} />
                <button type="submit" className={buttonStyles.glass}>
                  {next.label}
                </button>
              </form>
            )}
          </li>
        );
      })}
    </ul>
  );
}
