import { IS_TEST_SITE } from "@/lib/test-site";

/** A quiet line above the header on the test site, on every page. */
export function TestSiteNotice() {
  if (!IS_TEST_SITE) return null;

  return (
    <p role="note" className="bg-mist-wash px-4 py-2 text-center text-xs text-pretty text-ink-soft">
      <span className="font-medium text-ink">Versión de prueba.</span> Los precios, los distribuidores y los
      técnicos son de ejemplo, y no se cobra nada.
    </p>
  );
}
