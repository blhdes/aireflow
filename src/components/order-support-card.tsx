import { CalendarClock, CircleAlert, MessageCircleQuestionMark, Wrench, type LucideIcon } from "lucide-react";
import { eyebrow } from "@/lib/styles";

/** What the lifelong follow-up will cover, once the equipment is installed. */
export const SUPPORT_TOPICS: { icon: LucideIcon; label: string }[] = [
  { icon: CircleAlert, label: "Averías" },
  { icon: MessageCircleQuestionMark, label: "Dudas" },
  { icon: CalendarClock, label: "Revisiones" },
  { icon: Wrench, label: "Reparaciones" },
];

/** The lifelong follow-up the order page leads to. */
export function OrderSupportCard({ installed }: { installed: boolean }) {
  return (
    <section className="glass @container flex flex-col gap-4 rounded-3xl p-6 sm:p-8">
      <h2 className={eyebrow}>Asistencia</h2>
      {/* Registering incidents isn't built yet, so the copy never promises it's already here. */}
      <p className="text-sm text-pretty text-ink-soft">
        {installed
          ? "Pronto podrás registrar desde aquí averías, dudas y revisiones. Todo quedará en el historial del equipo, también las reparaciones."
          : "Cuando tu equipo esté instalado, desde aquí podrás registrar averías, dudas y revisiones. Todo queda en el historial del equipo, también las reparaciones."}
      </p>
      <ul className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm @md:grid-cols-4">
        {SUPPORT_TOPICS.map(({ icon: Icon, label }) => (
          <li key={label} className="flex items-center gap-2">
            <Icon aria-hidden="true" className="size-4 shrink-0 text-mist-deep" />
            {label}
          </li>
        ))}
      </ul>
    </section>
  );
}
