import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { TestSiteNotice } from "@/components/test-site-notice";
import { IS_TEST_SITE } from "@/lib/test-site";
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
  // The test site stays out of search results (pages with their own robots keep theirs).
  ...(IS_TEST_SITE && { robots: { index: false, follow: false } }),
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${geistSans.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <TestSiteNotice />
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
