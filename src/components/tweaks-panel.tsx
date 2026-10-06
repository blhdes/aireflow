"use client";

import { SlidersHorizontal, X } from "lucide-react";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { eyebrow } from "@/lib/styles";
import {
  TWEAK_COPY,
  TWEAK_IDS,
  TWEAK_VERSIONS,
  tweakChoicesSchema,
  tweaksCss,
  TWEAKS_STORAGE_KEY,
  TWEAKS_STYLE_ID,
  type TweakChoices,
  type TweakId,
  type TweakVersion,
} from "@/lib/tweaks";

// The saved choices live in localStorage; this tab hears its own changes through CHANGE_EVENT
// and other tabs through "storage".
const CHANGE_EVENT = "aireflow:tweaks-change";

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

const readSaved = () => localStorage.getItem(TWEAKS_STORAGE_KEY) ?? "{}";

function parseChoices(raw: string): TweakChoices {
  try {
    const parsed = tweakChoicesSchema.safeParse(JSON.parse(raw));
    if (parsed.success) return parsed.data;
    console.error("[tweaks] Ignoring saved versions with an unexpected shape", parsed.error);
  } catch (error) {
    console.error("[tweaks] Ignoring saved versions that aren't valid JSON", error);
  }
  return {};
}

function saveChoices(choices: TweakChoices) {
  localStorage.setItem(TWEAKS_STORAGE_KEY, JSON.stringify(choices));
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

/** Writes the CSS that shows each chosen version (the boot script in layout.tsx did it first). */
function applyChoices(choices: TweakChoices) {
  let style = document.getElementById(TWEAKS_STYLE_ID);
  if (!style) {
    style = document.createElement("style");
    style.id = TWEAKS_STYLE_ID;
    document.head.append(style);
  }
  style.textContent = tweaksCss(choices);
}

const VERSION_LABELS: Record<TweakVersion, string> = { antes: "Antes", ahora: "Ahora" };

/** Floating switches to compare each place before and after the live miniatures. */
export function TweaksPanel() {
  const raw = useSyncExternalStore(subscribe, readSaved, () => "{}");
  const choices = useMemo(() => parseChoices(raw), [raw]);
  const [open, setOpen] = useState(false);

  useEffect(() => applyChoices(choices), [choices]);

  const choose = (id: TweakId, version: TweakVersion) => saveChoices({ ...choices, [id]: version });
  const chooseAll = (version: TweakVersion) =>
    saveChoices(Object.fromEntries(TWEAK_IDS.map((id) => [id, version])));

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="glass fixed right-4 bottom-4 z-50 inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-medium"
      >
        <SlidersHorizontal aria-hidden="true" className="size-4 text-mist-deep" />
        Tweaks
      </button>
    );
  }

  return (
    <section
      aria-label="Tweaks"
      // Opaque: it floats over the page and must read well on top of anything.
      className="glass fixed right-4 bottom-4 z-50 flex max-h-[calc(100dvh-2rem)] w-88 max-w-[calc(100vw-2rem)] flex-col gap-5 overflow-y-auto rounded-3xl bg-canvas p-5"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <p className={eyebrow}>Tweaks</p>
          <p className="text-sm text-pretty text-ink-soft">
            Compara cada sitio antes y después de las maquetas. Solo se ve en local.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Cerrar tweaks"
          className="rounded-full p-1 text-ink-faint transition-colors hover:text-ink"
        >
          <X aria-hidden="true" className="size-4" />
        </button>
      </div>

      <ul className="flex flex-col gap-4">
        {TWEAK_IDS.map((id) => {
          const current = choices[id] ?? "ahora";
          return (
            <li key={id} className="flex flex-col gap-2">
              <p className="text-sm font-medium">{TWEAK_COPY[id].label}</p>
              <div
                role="radiogroup"
                aria-label={TWEAK_COPY[id].label}
                className="grid grid-cols-2 gap-1 rounded-xl bg-field p-1 ring-1 ring-field-ring ring-inset"
              >
                {TWEAK_VERSIONS.map((version) => (
                  <button
                    key={version}
                    type="button"
                    role="radio"
                    aria-checked={current === version}
                    onClick={() => choose(id, version)}
                    className={`rounded-lg px-3 py-1.5 text-sm transition-colors ${
                      current === version ? "bg-ink text-canvas" : "text-ink-soft hover:text-ink"
                    }`}
                  >
                    {VERSION_LABELS[version]}
                  </button>
                ))}
              </div>
              <p className="text-xs text-ink-faint">{TWEAK_COPY[id][current]}</p>
            </li>
          );
        })}
      </ul>

      <div className="flex gap-5 text-sm">
        {TWEAK_VERSIONS.map((version) => (
          <button
            key={version}
            type="button"
            onClick={() => chooseAll(version)}
            className="text-ink-soft underline underline-offset-4 hover:text-ink"
          >
            Todo {VERSION_LABELS[version].toLowerCase()}
          </button>
        ))}
      </div>
    </section>
  );
}
