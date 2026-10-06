"use client";

import { useEffect, useState } from "react";
import { INSTALLER_KIND_LABELS, INSTALLER_MODE_COPY, INSTALLER_MODES, type InstallerMode } from "@/lib/domain";
import { formatDistance, pluralize } from "@/lib/format";
import type { InstallerCandidate, InstallerSearchResponse } from "@/lib/installer-types";
import { eyebrow } from "@/lib/styles";
import { INSTALLER_MODE_ICONS } from "./domain-icons";
import { InstallerAvatar } from "./installer-avatar";
import { Rating } from "./rating";

type SearchResult =
  | { key: string; status: "ok"; served: boolean; candidates: InstallerCandidate[] }
  | { key: string; status: "error" };

type InstallerPickerProps = {
  postalCode: string;
  defaultMode?: InstallerMode;
  defaultInstallerId?: string;
  /** Fixed technicians instead of a search, for the miniatures that explain how ordering works. */
  sample?: InstallerCandidate[];
};

/**
 * Lets the customer choose how their technician is picked. Loads the technicians
 * that cover the postal code typed in the form, ranked by the chosen mode.
 */
export function InstallerPicker({
  postalCode,
  defaultMode = "automatico",
  defaultInstallerId = "",
  sample,
}: InstallerPickerProps) {
  const [mode, setMode] = useState<InstallerMode>(defaultMode);
  const [chosenId, setChosenId] = useState(defaultInstallerId);
  const [result, setResult] = useState<SearchResult | null>(null);

  const searchKey = /^\d{5}$/.test(postalCode) ? `${postalCode}:${mode}` : null;

  useEffect(() => {
    if (!searchKey || sample) return;
    const controller = new AbortController();
    fetch(`/api/instaladores?cp=${postalCode}&orden=${mode}`, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = (await response.json()) as InstallerSearchResponse;
        setResult({ key: searchKey, status: "ok", served: data.served, candidates: data.candidates });
      })
      .catch((error: unknown) => {
        // A newer postal code replaced this request: nothing went wrong.
        if (controller.signal.aborted) return;
        console.error("[checkout] Could not load installers", error);
        setResult({ key: searchKey, status: "error" });
      });
    return () => controller.abort();
  }, [searchKey, postalCode, mode, sample]);

  const current: SearchResult | null = sample
    ? { key: searchKey ?? "", status: "ok", served: true, candidates: sample }
    : result && result.key === searchKey
      ? result
      : null;
  const candidates = current?.status === "ok" ? current.candidates : [];
  // What the customer picked, or the top of the list until they pick someone else.
  const selected =
    mode === "automatico" ? null : (candidates.find((item) => item.id === chosenId) ?? candidates[0] ?? null);

  return (
    <fieldset className="flex flex-col gap-4">
      <legend className="mb-5 flex flex-col gap-1">
        <span className={eyebrow}>Tu técnico</span>
        <span className="text-sm text-ink-soft">Elige cómo asignamos a quien instalará tu equipo.</span>
      </legend>

      <input type="hidden" name="installerMode" value={mode} />
      <input type="hidden" name="installerId" value={selected?.id ?? ""} />

      {/* Three columns once the form itself is wide enough, also inside a screen miniature. */}
      <div className="@container">
        <div className="grid gap-2 @lg:grid-cols-3">
          {INSTALLER_MODES.map((option) => {
            const Icon = INSTALLER_MODE_ICONS[option];
            return (
              <label
                key={option}
                className="flex cursor-pointer items-center gap-3 rounded-xl bg-field px-4 py-3 text-sm ring-1 ring-field-ring ring-inset has-checked:ring-2 has-checked:ring-mist-deep"
              >
                <input
                  type="radio"
                  name="installer-mode-option"
                  checked={mode === option}
                  onChange={() => setMode(option)}
                  className="size-4 accent-mist-deep"
                />
                {INSTALLER_MODE_COPY[option].label}
                <Icon aria-hidden="true" className="ml-auto size-4 shrink-0 text-mist-deep" />
              </label>
            );
          })}
        </div>
      </div>
      <p className="text-sm text-ink-soft">{INSTALLER_MODE_COPY[mode].description}</p>

      {!searchKey && (
        <p className="text-sm text-ink-faint">Escribe tu código postal para ver los técnicos de tu zona.</p>
      )}
      {searchKey && !current && <p className="text-sm text-ink-faint">Buscando técnicos en tu zona…</p>}
      {current?.status === "error" && (
        <p className="text-sm text-ink-soft">
          No hemos podido cargar los técnicos. Si continúas, te asignaremos el mejor disponible.
        </p>
      )}
      {current?.status === "ok" && !current.served && (
        <p className="text-sm text-ink-soft">Todavía no instalamos en ese código postal.</p>
      )}
      {current?.status === "ok" && current.served && candidates.length === 0 && (
        <p className="rounded-2xl bg-mist-wash px-4 py-3 text-sm">
          Aún no hay técnicos verificados en tu zona. Te asignaremos uno de nuestra red y te avisaremos
          antes de la visita.
        </p>
      )}

      {mode === "automatico" && candidates[0] && (
        <div className="flex flex-col gap-2 rounded-2xl bg-mist-wash px-4 py-3">
          <span className="text-xs text-ink-faint">Ahora mismo te asignaríamos a</span>
          <CandidateSummary candidate={candidates[0]} />
        </div>
      )}

      {mode !== "automatico" && candidates.length > 0 && (
        <div className="flex flex-col gap-2">
          {candidates.map((candidate) => (
            <label
              key={candidate.id}
              className={`flex cursor-pointer items-start gap-4 rounded-2xl px-4 py-3 transition-colors ${
                selected?.id === candidate.id ? "bg-field ring-1 ring-mist-deep/40 ring-inset" : "hover:bg-mist-wash"
              }`}
            >
              <input
                type="radio"
                name="installer-choice-option"
                checked={selected?.id === candidate.id}
                onChange={() => setChosenId(candidate.id)}
                className="mt-1 size-4 accent-mist-deep"
              />
              <CandidateSummary candidate={candidate} />
            </label>
          ))}
        </div>
      )}
    </fieldset>
  );
}

function CandidateSummary({ candidate }: { candidate: InstallerCandidate }) {
  const details = [
    INSTALLER_KIND_LABELS[candidate.kind],
    `${candidate.baseCity}, ${formatDistance(candidate.distanceKm)}`,
    candidate.completedJobs > 0
      ? `${pluralize(candidate.completedJobs, "instalación", "instalaciones")} con Aireflow`
      : null,
    candidate.isDemo ? "Perfil de demostración" : null,
  ].filter(Boolean);

  return (
    <span className="flex flex-1 items-start gap-3">
      <InstallerAvatar
        name={candidate.businessName}
        kind={candidate.kind}
        avatarUrl={candidate.avatarUrl}
        size="sm"
      />
      <span className="flex flex-1 flex-col gap-1">
        <span className="flex flex-wrap items-baseline justify-between gap-x-4">
          <span className="text-sm font-medium">{candidate.businessName}</span>
          <a
            href={`/instaladores/${candidate.slug}`}
            target="_blank"
            rel="noopener"
            className="text-xs text-ink-soft underline underline-offset-4 hover:text-ink"
          >
            Ver perfil
          </a>
        </span>
        <Rating rating={candidate.rating} count={candidate.reviewCount} />
        <span className="text-xs text-ink-faint">{details.join(" · ")}</span>
      </span>
    </span>
  );
}
