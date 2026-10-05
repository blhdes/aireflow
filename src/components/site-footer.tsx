import Link from "next/link";
import { servedProvincesText } from "@/lib/service-area";
import { container } from "@/lib/styles";

export function SiteFooter() {
  return (
    <footer className={`${container} mt-24 pb-12`}>
      <div className="flex flex-col gap-6 text-sm text-ink-soft sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-2">
          <Link href="/" className="text-base font-semibold tracking-tight text-ink">
            aireflow
          </Link>
          <p>Aire acondicionado con instalación y seguimiento de por vida.</p>
          <p>Instalamos en {servedProvincesText}.</p>
        </div>
        <p className="text-xs text-ink-faint sm:text-right">
          Fotos y fichas técnicas oficiales de cada fabricante.
          <br />
          Precios y disponibilidad orientativos.
        </p>
      </div>
    </footer>
  );
}
