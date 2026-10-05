import type { NextRequest } from "next/server";
import { z } from "zod";
import { INSTALLER_MODES } from "@/lib/domain";
import type { InstallerSearchResponse } from "@/lib/installer-types";
import { findInstallersFor, toCandidate } from "@/lib/installers";
import { isServedPostalCode, SPANISH_POSTAL_CODE } from "@/lib/service-area";

const querySchema = z.object({
  cp: z.string().regex(SPANISH_POSTAL_CODE),
  orden: z.enum(INSTALLER_MODES).catch("automatico"),
});

/** Technicians that cover a postal code, used by the checkout to let the customer choose. */
export async function GET(request: NextRequest) {
  const parsed = querySchema.safeParse({
    cp: request.nextUrl.searchParams.get("cp"),
    orden: request.nextUrl.searchParams.get("orden"),
  });
  if (!parsed.success) {
    return Response.json({ error: "Código postal no válido" }, { status: 400 });
  }

  const { cp, orden } = parsed.data;
  if (!isServedPostalCode(cp)) {
    return Response.json({ served: false, candidates: [] } satisfies InstallerSearchResponse);
  }

  const ranked = await findInstallersFor(cp, orden);
  return Response.json({
    served: true,
    candidates: ranked.slice(0, 6).map(toCandidate),
  } satisfies InstallerSearchResponse);
}
