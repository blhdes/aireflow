import Link from "next/link";
import { Suspense } from "react";
import { getCartSummary } from "@/lib/cart";

const navLink = "rounded-full px-3 py-2 text-sm text-ink-soft transition-colors hover:text-ink";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 px-4 pt-3 sm:px-6">
      <nav
        aria-label="Principal"
        className="glass mx-auto flex h-14 max-w-6xl items-center justify-between rounded-2xl pr-2 pl-5"
      >
        <Link href="/" className="text-lg font-semibold tracking-tight">
          aireflow
        </Link>
        <div className="flex items-center gap-1">
          <Link href="/catalogo" className={navLink}>
            Catálogo
          </Link>
          <Link href="/#como-funciona" className={`${navLink} hidden sm:inline-flex`}>
            Cómo funciona
          </Link>
          <Suspense fallback={<CartLinkView count={0} />}>
            <CartLink />
          </Suspense>
        </div>
      </nav>
    </header>
  );
}

// Reads the cart cookie, so it renders per request inside its own Suspense boundary.
async function CartLink() {
  const cart = await getCartSummary();
  return <CartLinkView count={cart.unitCount} />;
}

function CartLinkView({ count }: { count: number }) {
  return (
    <Link
      href="/carrito"
      className="ml-1 inline-flex h-10 items-center gap-2 rounded-xl bg-ink/5 px-4 text-sm font-medium transition-colors hover:bg-ink/10"
    >
      Carrito
      {count > 0 && (
        <span className="tabular-nums text-mist-deep" aria-label={`${count} en el carrito`}>
          {count}
        </span>
      )}
    </Link>
  );
}
