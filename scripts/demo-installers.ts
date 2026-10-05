// Loads sample installers and reviews so the directory and the checkout choice can be
// tried locally. Everything is flagged isDemo and labelled as such on the website.
// Refuses to run against anything that isn't the local SQLite file.
import { existsSync } from "node:fs";
import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import { DEFAULT_DATABASE_URL } from "../src/db/config";
import * as schema from "../src/db/schema";

type DemoInstaller = {
  name: string;
  postalCode: string;
  city: string;
  radiusKm: number;
  years: number;
  ratings: number[];
};

const DEMO: DemoInstaller[] = [
  { name: "Técnico demo Gràcia", postalCode: "08012", city: "Barcelona", radiusKm: 15, years: 12, ratings: [5, 5, 4, 5, 5] },
  { name: "Técnico demo Sants", postalCode: "08014", city: "Barcelona", radiusKm: 20, years: 7, ratings: [4, 5, 4] },
  { name: "Técnico demo Maresme", postalCode: "08301", city: "Mataró", radiusKm: 30, years: 18, ratings: [5, 4, 5, 5, 4, 5] },
  { name: "Técnico demo Vallès", postalCode: "08201", city: "Sabadell", radiusKm: 35, years: 9, ratings: [4, 4, 5] },
  { name: "Técnico demo Baix Llobregat", postalCode: "08901", city: "L'Hospitalet de Llobregat", radiusKm: 20, years: 4, ratings: [] },
  { name: "Técnico demo Girona", postalCode: "17001", city: "Girona", radiusKm: 40, years: 15, ratings: [5, 5, 4] },
  { name: "Técnico demo Tarragona", postalCode: "43001", city: "Tarragona", radiusKm: 45, years: 11, ratings: [4, 5] },
  { name: "Técnico demo Lleida", postalCode: "25001", city: "Lleida", radiusKm: 50, years: 6, ratings: [4] },
];

const COMMENTS = [
  "Llegó puntual, dejó todo limpio y nos explicó bien el mando.",
  "Instalación rápida y muy cuidadosa con la pared del salón.",
  "Nos aconsejó dónde poner la unidad exterior para que no molestara a los vecinos.",
  "Todo correcto. Tuvo que volver a ajustar el desagüe, pero lo solucionó enseguida.",
  "Muy profesional. Repasó con nosotros el mantenimiento de los filtros.",
  "Trato amable y trabajo limpio. Repetiríamos.",
];

async function main() {
  if (existsSync(".env.local")) process.loadEnvFile(".env.local");
  const url = process.env.DATABASE_URL || DEFAULT_DATABASE_URL;
  if (!url.startsWith("file:")) {
    throw new Error(`Demo data is only for the local database, not ${url}`);
  }

  const db = drizzle(createClient({ url }), { schema });
  const now = Date.now();

  for (const [index, demo] of DEMO.entries()) {
    const number = index + 1;
    const userId = `demo-user-${number}`;
    const installerId = `demo-installer-${number}`;

    const demoUser = {
      id: userId,
      name: demo.name,
      email: `demo-instalador-${number}@aireflow.test`,
      role: "installer" as const,
    };
    await db.insert(schema.user).values(demoUser).onConflictDoUpdate({ target: schema.user.id, set: demoUser });

    const installer = {
      id: installerId,
      userId,
      slug: `tecnico-demo-${number}`,
      businessName: demo.name,
      phone: "600000000",
      basePostalCode: demo.postalCode,
      baseCity: demo.city,
      serviceRadiusKm: demo.radiusKm,
      yearsExperience: demo.years,
      fgasCertificate: `DEMO-${number}`,
      bio: `Perfil de demostración para probar la plataforma. Instalación de splits de pared y conductos en ${demo.city} y alrededores, con revisión del equipo al terminar.`,
      status: "verificado" as const,
      isDemo: true,
      createdAt: new Date(now - number * 86_400_000),
    };
    await db.insert(schema.installers).values(installer).onConflictDoUpdate({
      target: schema.installers.id,
      set: installer,
    });

    for (const [reviewIndex, rating] of demo.ratings.entries()) {
      const review = {
        id: `demo-review-${number}-${reviewIndex + 1}`,
        installerId,
        orderId: null,
        authorName: "Cliente demo",
        rating,
        comment: COMMENTS[(index + reviewIndex) % COMMENTS.length],
        isDemo: true,
        createdAt: new Date(now - (reviewIndex + 1) * 9 * 86_400_000),
      };
      await db.insert(schema.reviews).values(review).onConflictDoUpdate({
        target: schema.reviews.id,
        set: review,
      });
    }
  }

  console.log(`[db:demo] ${DEMO.length} instaladores de demostración listos en ${url}`);
}

main().catch((error: unknown) => {
  console.error("[db:demo] No se pudieron cargar los datos de demostración", error);
  process.exit(1);
});
