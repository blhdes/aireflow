import { ShoppingBag } from "lucide-react";
import Link from "next/link";
import { buttonStyles } from "@/lib/styles";

export function EmptyCart() {
  return (
    <div className="glass flex flex-col items-start gap-4 rounded-3xl p-8">
      <ShoppingBag aria-hidden="true" className="size-7 text-mist-deep" />
      <p className="text-lg font-medium tracking-tight">Tu carrito está vacío.</p>
      <p className="max-w-md text-sm text-ink-soft">
        Elige un modelo del catálogo. El precio que ves ya incluye la instalación.
      </p>
      <Link href="/catalogo" className={buttonStyles.primary}>
        Ver catálogo
      </Link>
    </div>
  );
}
