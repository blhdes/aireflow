import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { TWEAKS_BOOT_SCRIPT, TWEAKS_ENABLED } from "@/lib/tweaks";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: {
    default: "Aireflow · Aire acondicionado y ventiladores con instalación",
    template: "%s · Aireflow",
  },
  description:
    "Compara aires acondicionados y ventiladores de techo de varios distribuidores, cómpralos con la instalación incluida y ten un historial de por vida para cada avería, duda o revisión.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  // Local-only "antes / ahora" switches (see lib/tweaks.ts). The check is written out here, not
  // TWEAKS_ENABLED, so a build drops the import and doesn't even ship the panel's code.
  const TweaksPanel =
    process.env.NODE_ENV === "development" ? (await import("@/components/tweaks-panel")).TweaksPanel : null;

  return (
    <html lang="es" className={`${geistSans.variable} h-full antialiased`}>
      {/* Local-only "antes / ahora" switches, see lib/tweaks.ts. */}
      {TWEAKS_ENABLED && (
        <head>
          <script dangerouslySetInnerHTML={{ __html: TWEAKS_BOOT_SCRIPT }} />
        </head>
      )}
      <body className="flex min-h-full flex-col font-sans">
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
        {TweaksPanel && <TweaksPanel />}
      </body>
    </html>
  );
}
