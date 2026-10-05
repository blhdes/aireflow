import { LayoutDashboard, LogOut, PackageOpen } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { signOut } from "@/app/actions/auth";
import { ORDER_STATUS_ICONS } from "@/components/domain-icons";
import { requireSession } from "@/lib/auth";
import { ORDER_STATUS_COPY } from "@/lib/domain";
import { formatDateTime, formatEuros } from "@/lib/format";
import { getOrdersForUser } from "@/lib/orders";
import { buttonStyles, container, eyebrow } from "@/lib/styles";

export const metadata: Metadata = { title: "Mi cuenta", robots: { index: false, follow: false } };

export default function AccountPage() {
  return (
    <div className={`${container} pt-14`}>
      <Suspense fallback={<div className="glass h-96 rounded-3xl opacity-60" aria-hidden="true" />}>
        <AccountContent />
      </Suspense>
    </div>
  );
}

async function AccountContent() {
  const session = await requireSession("/cuenta");
  const myOrders = await getOrdersForUser(session.user.id);
  const isInstaller = session.user.role === "installer";
  const firstName = session.user.name.split(" ")[0];

  return (
    <div className="flex flex-col gap-10">
      <header className="flex flex-wrap items-end justify-between gap-6">
        <div className="flex flex-col gap-2">
          <p className={eyebrow}>Mi cuenta</p>
          <h1 className="text-4xl font-semibold tracking-tight">Hola, {firstName}.</h1>
          <p className="text-ink-soft">{session.user.email}</p>
        </div>
        <form action={signOut}>
          <button type="submit" className={buttonStyles.glass}>
            <LogOut aria-hidden="true" className="size-4" />
            Cerrar sesión
          </button>
        </form>
      </header>

      {isInstaller && (
        <Link
          href="/panel"
          className="glass flex items-start gap-4 rounded-3xl p-6 transition-colors hover:bg-mist-wash"
        >
          <LayoutDashboard aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-mist-deep" />
          <span className="flex flex-col gap-1">
            <span className="font-medium">Panel de instalador</span>
            <span className="text-sm text-ink-soft">Tu perfil, tus trabajos asignados y tus reseñas.</span>
          </span>
        </Link>
      )}

      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold tracking-tight">Tus pedidos</h2>
        {myOrders.length === 0 ? (
          <div className="glass flex flex-col items-start gap-4 rounded-3xl p-6">
            <PackageOpen aria-hidden="true" className="size-7 text-mist-deep" />
            <p className="text-ink-soft">Todavía no has hecho ningún pedido.</p>
            <Link href="/catalogo" className={buttonStyles.primary}>
              Ver catálogo
            </Link>
          </div>
        ) : (
          <ul className="flex flex-col gap-3">
            {myOrders.map((order) => {
              const StatusIcon = ORDER_STATUS_ICONS[order.status];
              return (
                <li key={order.id}>
                  <Link
                    href={`/pedido/${order.code}`}
                    className="glass flex flex-wrap items-center justify-between gap-4 rounded-3xl p-5 transition-colors hover:bg-mist-wash"
                  >
                    <span className="flex flex-col gap-1">
                      <span className="font-medium">{order.items.map((item) => item.productName).join(", ")}</span>
                      <span className="text-sm text-ink-soft">
                        {order.code} · {formatDateTime(order.createdAt)}
                      </span>
                    </span>
                    <span className="flex flex-col items-end gap-1">
                      <span className="font-semibold tabular-nums">{formatEuros(order.totalCents)}</span>
                      <span className="flex items-center gap-1.5 text-sm text-mist-deep">
                        <StatusIcon aria-hidden="true" className="size-4 shrink-0" />
                        {ORDER_STATUS_COPY[order.status].label}
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {!isInstaller && (
        <section className="glass flex flex-col items-start gap-3 rounded-3xl p-6">
          <h2 className="font-medium">¿Eres instalador de aire acondicionado?</h2>
          <p className="max-w-lg text-sm text-ink-soft">
            Por tu cuenta o con tu empresa: date de alta, crea tu perfil con tus trabajos y recibe
            instalaciones en tu zona.
          </p>
          <Link href="/instaladores/alta" className="text-sm text-ink underline underline-offset-4">
            Darme de alta como instalador
          </Link>
        </section>
      )}
    </div>
  );
}
