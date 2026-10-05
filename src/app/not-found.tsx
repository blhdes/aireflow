import { SearchX } from "lucide-react";
import Link from "next/link";
import { buttonStyles, container } from "@/lib/styles";

export default function NotFound() {
  return (
    <div className={`${container} flex flex-col items-start gap-4 pt-24`}>
      <SearchX aria-hidden="true" className="size-8 text-mist-deep" />
      <h1 className="text-3xl font-semibold tracking-tight">No encontramos esta página.</h1>
      <p className="text-ink-soft">Puede que el enlace esté mal escrito o que el modelo ya no exista.</p>
      <Link href="/catalogo" className={buttonStyles.primary}>
        Ver catálogo
      </Link>
    </div>
  );
}
