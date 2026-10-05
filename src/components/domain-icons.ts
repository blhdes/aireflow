import {
  CalendarCheck,
  ClipboardCheck,
  History,
  LocateFixed,
  Scale,
  Star,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import type { InstallerMode, OrderStatus } from "@/lib/domain";

// One icon per business idea, so the same step or choice looks the same on every page.

export const ORDER_STATUS_ICONS: Record<OrderStatus, LucideIcon> = {
  recibido: ClipboardCheck,
  instalacion_programada: CalendarCheck,
  instalado: Wrench,
  en_seguimiento: History,
};

export const INSTALLER_MODE_ICONS: Record<InstallerMode, LucideIcon> = {
  automatico: Scale,
  valoracion: Star,
  cercania: LocateFixed,
};
