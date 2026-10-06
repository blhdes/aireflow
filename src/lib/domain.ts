// Shared business vocabulary. Safe to import from server and client code.

export const USER_ROLES = ["customer", "installer", "admin"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const UNIT_TYPES = ["split", "multisplit", "conductos", "cassette", "ventilador"] as const;
export type UnitType = (typeof UNIT_TYPES)[number];

export const UNIT_TYPE_LABELS: Record<UnitType, string> = {
  split: "Split de pared",
  multisplit: "Multisplit",
  conductos: "Conductos",
  cassette: "Cassette",
  ventilador: "Ventilador de techo",
};

export const ORDER_STATUSES = [
  "recibido",
  "instalacion_programada",
  "instalado",
  "en_seguimiento",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  recibido: "Pedido recibido",
  instalacion_programada: "Instalación programada",
  instalado: "Equipo instalado",
  en_seguimiento: "Seguimiento activo",
};

export const INSTALL_WINDOWS = ["manana", "tarde"] as const;
export type InstallWindow = (typeof INSTALL_WINDOWS)[number];

export const INSTALL_WINDOW_LABELS: Record<InstallWindow, string> = {
  manana: "Mañana, de 9:00 a 14:00",
  tarde: "Tarde, de 15:00 a 20:00",
};

/**
 * The window inside a sentence. "Mañana" alone could read as "tomorrow" next to a date,
 * so sentences say "por la mañana".
 */
export const INSTALL_WINDOW_PHRASES: Record<InstallWindow, string> = {
  manana: "por la mañana, de 9:00 a 14:00",
  tarde: "por la tarde, de 15:00 a 20:00",
};

/** How the customer wants to be contacted to agree the installation day. */
export const CONTACT_CHANNELS = ["whatsapp", "llamada"] as const;
export type ContactChannel = (typeof CONTACT_CHANNELS)[number];

export const CONTACT_CHANNEL_LABELS: Record<ContactChannel, string> = {
  whatsapp: "Por WhatsApp",
  llamada: "Por teléfono",
};

/** For the technician, next to the customer's phone. */
export const CONTACT_PREFERENCES: Record<ContactChannel, string> = {
  whatsapp: "Prefiere que le escribas por WhatsApp.",
  llamada: "Prefiere que le llames.",
};

/** Installers work on their own (autónomos) or as a company. Both are promoted the same way. */
export const INSTALLER_KINDS = ["autonomo", "empresa"] as const;
export type InstallerKind = (typeof INSTALLER_KINDS)[number];

/** Shown on cards and profiles. "Profesional independiente" reads right for anyone. */
export const INSTALLER_KIND_LABELS: Record<InstallerKind, string> = {
  autonomo: "Profesional independiente",
  empresa: "Empresa instaladora",
};

export const INSTALLER_STATUSES = ["pendiente", "verificado", "suspendido"] as const;
export type InstallerStatus = (typeof INSTALLER_STATUSES)[number];

export const INSTALLER_STATUS_LABELS: Record<InstallerStatus, string> = {
  pendiente: "Pendiente de verificación",
  verificado: "Verificado",
  suspendido: "Suspendido",
};

/**
 * How the customer chooses the technician at checkout: let the platform pick
 * (balanced), or pick one from the list sorted by reviews or by distance.
 */
export const INSTALLER_MODES = ["automatico", "valoracion", "cercania"] as const;
export type InstallerMode = (typeof INSTALLER_MODES)[number];

export const INSTALLER_MODE_COPY: Record<InstallerMode, { label: string; description: string }> = {
  automatico: {
    label: "Automático",
    description: "Equilibra valoración, cercanía y carga de trabajo para darte el mejor técnico disponible.",
  },
  valoracion: {
    label: "Mejor valorados",
    description: "Elige entre los técnicos con mejores reseñas de clientes.",
  },
  cercania: {
    label: "Más cercanos",
    description: "Elige entre los técnicos que están más cerca de tu casa.",
  },
};
