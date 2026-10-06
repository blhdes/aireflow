import Link from "next/link";
import { servedProvincesText } from "@/lib/service-area";
import { container } from "@/lib/styles";
import { Tweak } from "./tweak";

const footerLink = "hover:text-ink";

export function SiteFooter() {
  return (
    <footer className={`${container} mt-24 pb-12`}>
      <div className="flex flex-col gap-8 text-sm text-ink-soft sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-3">
          <Link href="/" aria-label="Aireflow, inicio" className="text-ink">
            <span aria-hidden="true" className="wordmark h-[18px]" />
          </Link>
          <p>Aire acondicionado y ventiladores de techo, con instalación y seguimiento de por vida.</p>
          <p>Instalamos en {servedProvincesText}.</p>
          <p className="flex flex-wrap gap-x-4 gap-y-2">
            <Link href="/catalogo" className={footerLink}>
              Catálogo
            </Link>
            <Tweak
              id="pagina"
              inline
              before={null}
              after={
                <Link href="/como-funciona" className={footerLink}>
                  Cómo funciona
                </Link>
              }
            />
            <Link href="/instaladores" className={footerLink}>
              Instaladores
            </Link>
            <Link href="/instaladores/alta" className={footerLink}>
              Trabaja con nosotros
            </Link>
          </p>
        </div>
        <p className="text-xs text-ink-faint sm:text-right">
          Fotos y fichas técnicas oficiales de cada fabricante.
          <br />
          Precios y disponibilidad orientativos.
          <br />
          Códigos postales: GeoNames (CC BY 4.0).
        </p>
      </div>
    </footer>
  );
}
