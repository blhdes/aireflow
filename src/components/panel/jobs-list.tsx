import Link from "next/link";
import { advanceJob } from "@/app/actions/installers";
import { INSTALL_WINDOW_LABELS, ORDER_STATUS_COPY } from "@/lib/domain";
import { formatIsoDate } from "@/lib/format";
import type { OwnInstaller } from "@/lib/installers";
import { buttonStyles } from "@/lib/styles";

type Job = OwnInstaller["orders"][number];

/** The next step the technician can confirm for a job, if any. */
const NEXT_STEP: Partial<Record<Job["status"], { step: "programar" | "instalado"; label: string }>> = {
  recibido: { step: "programar", label: "Fecha confirmada con el cliente" },
  instalacion_programada: { step: "instalado", label: "Marcar como instalado" },
};

export function JobsList({ jobs }: { jobs: Job[] }) {
  if (jobs.length === 0) {
    return <p className="text-sm text-ink-soft">Todavía no tienes trabajos asignados.</p>;
  }

  return (
    <ul className="flex flex-col gap-3">
      {jobs.map((job) => {
        const next = NEXT_STEP[job.status];
        return (
          <li key={job.id} className="flex flex-col gap-3 rounded-2xl bg-field p-4 ring-1 ring-field-ring ring-inset">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <Link href={`/pedido/${job.code}`} className="font-medium underline-offset-4 hover:underline">
                {job.items.map((item) => `${item.quantity} × ${item.productName}`).join(", ")}
              </Link>
              <span className="text-sm text-mist-deep">{ORDER_STATUS_COPY[job.status].label}</span>
            </div>
            <p className="text-sm text-ink-soft">
              {job.customerName} · {job.address}, {job.postalCode} {job.city} · {job.phone}
            </p>
            <p className="text-sm text-ink-soft">
              Preferencia: {formatIsoDate(job.preferredDate)}, {INSTALL_WINDOW_LABELS[job.installWindow].toLowerCase()}
            </p>
            {job.notes && <p className="text-sm text-ink-soft">Notas: {job.notes}</p>}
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
