// Shared business vocabulary. Safe to import from server and client code.

export const UNIT_TYPES = ["split", "multisplit", "conductos", "cassette"] as const;
export type UnitType = (typeof UNIT_TYPES)[number];

export const UNIT_TYPE_LABELS: Record<UnitType, string> = {
  split: "Split de pared",
  multisplit: "Multisplit",
  conductos: "Conductos",
  cassette: "Cassette",
};

export const ORDER_STATUSES = [
  "recibido",
  "instalacion_programada",
  "instalado",
  "en_seguimiento",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const ORDER_STATUS_COPY: Record<OrderStatus, { label: string; description: string }> = {
  recibido: {
    label: "Pedido recibido",
    description: "Confirmamos la disponibilidad con el distribuidor y te llamamos para cerrar la fecha.",
  },
  instalacion_programada: {
    label: "Instalación programada",
    description: "Un técnico certificado tiene asignada tu instalación.",
  },
  instalado: {
    label: "Equipo instalado",
    description: "El técnico ha instalado el equipo y comprobado que funciona correctamente.",
  },
  en_seguimiento: {
    label: "Seguimiento activo",
    description: "Cada avería, duda o revisión queda registrada en el historial de tu equipo.",
  },
};

export const INSTALL_WINDOWS = ["manana", "tarde"] as const;
export type InstallWindow = (typeof INSTALL_WINDOWS)[number];

export const INSTALL_WINDOW_LABELS: Record<InstallWindow, string> = {
  manana: "Mañana, de 9:00 a 14:00",
  tarde: "Tarde, de 15:00 a 20:00",
};
