// Marks an installer as verified after checking, by hand, their fluorinated gas certificate,
// their registration as an installation company (RITE) and their civil liability insurance.
// Usage: npm run installers:verify -- installer@email.com
// Until there is an admin panel, this is how a profile becomes public.
import { existsSync } from "node:fs";
import { createClient } from "@libsql/client";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/libsql";
import { DEFAULT_DATABASE_URL } from "../src/db/config";
import * as schema from "../src/db/schema";
import { todayInSpain } from "../src/lib/install-dates";

async function main() {
  const email = process.argv[2]?.trim().toLowerCase();
  if (!email) throw new Error("Indica el email del instalador: npm run installers:verify -- correo@ejemplo.com");

  if (existsSync(".env.local")) process.loadEnvFile(".env.local");
  const url = process.env.DATABASE_URL || DEFAULT_DATABASE_URL;
  const db = drizzle(createClient({ url, authToken: process.env.DATABASE_AUTH_TOKEN || undefined }), { schema });

  const account = await db.query.user.findFirst({ where: eq(schema.user.email, email) });
  if (!account) throw new Error(`No hay ninguna cuenta con el email ${email}`);

  const installer = await db.query.installers.findFirst({ where: eq(schema.installers.userId, account.id) });
  if (!installer) throw new Error(`${email} no tiene perfil de instalador`);

  // Profiles from before these were asked have to complete them in their panel first.
  const { fgasCertificate, riteNumber, insurer, insurancePolicy, insuranceExpiry } = installer;
  if (!riteNumber || !insurer || !insurancePolicy || !insuranceExpiry) {
    throw new Error(`${installer.businessName} aún no ha indicado su inscripción RITE o su seguro (panel > Tu perfil)`);
  }
  if (insuranceExpiry <= todayInSpain()) {
    throw new Error(`El seguro de ${installer.businessName} venció el ${insuranceExpiry}`);
  }
  console.log(`[installers:verify] Comprobado a mano antes de publicar:
  Gases fluorados: ${fgasCertificate}
  RITE: ${riteNumber}
  Seguro RC: ${insurer}, póliza ${insurancePolicy}, vence el ${insuranceExpiry}`);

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
