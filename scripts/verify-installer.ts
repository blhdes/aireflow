// Marks an installer as verified after checking their fluorinated gas certificate.
// Usage: npm run installers:verify -- installer@email.com
// Until there is an admin panel, this is how a profile becomes public.
import { existsSync } from "node:fs";
import { createClient } from "@libsql/client";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/libsql";
import { DEFAULT_DATABASE_URL } from "../src/db/config";
import * as schema from "../src/db/schema";

async function main() {
  const email = process.argv[2]?.trim().toLowerCase();
  if (!email) throw new Error("Indica el email del instalador: npm run installers:verify -- correo@ejemplo.com");

  if (existsSync(".env.local")) process.loadEnvFile(".env.local");
  const url = process.env.DATABASE_URL || DEFAULT_DATABASE_URL;
  const db = drizzle(createClient({ url, authToken: process.env.DATABASE_AUTH_TOKEN || undefined }), { schema });

  const account = await db.query.user.findFirst({ where: eq(schema.user.email, email) });
  if (!account) throw new Error(`No hay ninguna cuenta con el email ${email}`);

  const updated = await db
    .update(schema.installers)
    .set({ status: "verificado" })
    .where(eq(schema.installers.userId, account.id))
    .returning({ businessName: schema.installers.businessName });
  if (updated.length === 0) throw new Error(`${email} no tiene perfil de instalador`);

  console.log(`[installers:verify] ${updated[0].businessName} ya es público.`);
  console.log("Su perfil aparecerá en el directorio en unos minutos (caché) o al reiniciar el servidor.");
}

main().catch((error: unknown) => {
  console.error("[installers:verify] No se pudo verificar al instalador", error);
  process.exit(1);
});
