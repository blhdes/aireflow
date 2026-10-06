import { INSTALL_WINDOW_PHRASES, type ContactChannel, type InstallWindow, type OrderStatus } from "./domain";
import { capitalize, formatDate, formatWeekdayDate } from "./format";
import { daysFromToday } from "./install-dates";

const INSTALLED_TEXT = "Esta página es el historial de tu equipo de por vida.";

const CONTACT_TEXT: Record<ContactChannel, string> = {
  whatsapp: "Te escribiremos por WhatsApp para confirmar la fecha de instalación.",
  llamada: "Te llamaremos para confirmar la fecha de instalación.",
};

const RELATIVE_DAYS: Partial<Record<number, string>> = { 0: "hoy", 1: "mañana" };

export type OrderHeading = { title: string; text: string };

/** The order fields the headline depends on. */
export type HeadingOrder = {
  status: OrderStatus;
  contactChannel: ContactChannel;
  scheduledDate: string | null;
  scheduledWindow: InstallWindow | null;
  installedAt: Date | null;
};

/** What the customer reads above the progress bar: where the order is and the one date that matters now. */
export function customerHeading(order: HeadingOrder, firstName: string, now: Date): OrderHeading {
  switch (order.status) {
    case "recibido":
      return {
        title: `Gracias, ${firstName}. Hemos recibido tu pedido.`,
        text: CONTACT_TEXT[order.contactChannel],
      };
    case "instalacion_programada":
      return scheduledHeading(order, firstName, now);
    case "instalado":
    case "en_seguimiento":
      return {
        title: `${firstName}, tu equipo ya está instalado.`,
        text: order.installedAt ? `Instalado el ${formatDate(order.installedAt)}. ${INSTALLED_TEXT}` : INSTALLED_TEXT,
      };
  }
}

function scheduledHeading(order: HeadingOrder, firstName: string, now: Date): OrderHeading {
  const scheduled = `${firstName}, tu instalación está programada.`;
  // Confirmed before the agreed date was saved with the order.
  if (!order.scheduledDate || !order.scheduledWindow) {
    return { title: scheduled, text: "Tu técnico ya tiene asignada la instalación." };
  }

  const date = formatWeekdayDate(order.scheduledDate);
  const timeWindow = INSTALL_WINDOW_PHRASES[order.scheduledWindow];
  const days = daysFromToday(order.scheduledDate, now);
  // The day has passed but the technician hasn't marked it installed yet: state the date, promise nothing.
  if (days < 0) return { title: scheduled, text: `${capitalize(date)}, ${timeWindow}.` };

  return {
    title: `${firstName}, tu instalación es ${RELATIVE_DAYS[days] ?? `el ${date}`}.`,
    text: `${capitalize(timeWindow)}.`,
  };
}
