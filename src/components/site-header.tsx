import { ShoppingBag, UserRound } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { getSession } from "@/lib/auth";
import { getCartSummary } from "@/lib/cart";
import { Tweak } from "./tweak";

const navLink = "rounded-full px-3 py-2 text-sm text-ink-soft transition-colors hover:text-ink";

// On phones the account and cart links show just their icon; the word stays for screen readers.
const iconLabel = "sr-only sm:not-sr-only";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 px-4 pt-3 sm:px-6">
      <nav
        aria-label="Principal"
        className="glass mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 rounded-2xl pr-2 pl-5"
      >
        <Link href="/" aria-label="Aireflow, inicio" className="flex items-center text-ink">
          <span aria-hidden="true" className="wordmark h-[21px]" />
        </Link>
        <div className="flex items-center gap-0.5">
          <Link href="/catalogo" className={navLink}>
            Catálogo
          </Link>
          <Tweak
            id="pagina"
            inline
            before={null}
            after={
              <Link href="/como-funciona" className={`${navLink} hidden md:inline-flex`}>
                Cómo funciona
              </Link>
            }
          />
          <Link href="/instaladores" className={`${navLink} hidden sm:inline-flex`}>
            Instaladores
          </Link>
          <Suspense fallback={<AccountLinkView signedIn={false} />}>
            <AccountLink />
          </Suspense>
          <Suspense fallback={<CartLinkView count={0} />}>
            <CartLink />
          </Suspense>
        </div>
      </nav>
    </header>
  );
}

// These read cookies, so they render per request inside their own Suspense boundaries.
async function AccountLink() {
  const session = await getSession();
  return <AccountLinkView signedIn={session !== null} />;
}

function AccountLinkView({ signedIn }: { signedIn: boolean }) {
  return (
    <Link href={signedIn ? "/cuenta" : "/entrar"} className={`${navLink} inline-flex items-center gap-2`}>
      <UserRound aria-hidden="true" className="size-[18px]" />
      <span className={iconLabel}>{signedIn ? "Cuenta" : "Entrar"}</span>
    </Link>
  );
}

async function CartLink() {
  const cart = await getCartSummary();
  return <CartLinkView count={cart.unitCount} />;
}

function CartLinkView({ count }: { count: number }) {
  return (
    <Link
      href="/carrito"
      className="ml-1 inline-flex h-10 items-center gap-2 rounded-xl bg-ink/5 px-3 text-sm font-medium transition-colors hover:bg-ink/10 sm:px-4"
    >
      <ShoppingBag aria-hidden="true" className="size-[18px]" />
      <span className={iconLabel}>Carrito</span>
      {count > 0 && (
        <span className="tabular-nums text-mist-deep">
          {count}
          <span className="sr-only"> {count === 1 ? "equipo" : "equipos"}</span>
        </span>
      )}
    </Link>
  );
}
