"use client";

import { useEffect } from "react";
import { buttonStyles, container } from "@/lib/styles";

type ErrorPageProps = {
  error: Error & { digest?: string };
  retry: () => void;
};

export default function ErrorPage({ error, retry }: ErrorPageProps) {
  useEffect(() => {
    console.error("[aireflow] Unexpected error while rendering a page", error);
  }, [error]);

  return (
    <div className={`${container} flex flex-col items-start gap-4 pt-24`}>
      <h1 className="text-3xl font-semibold tracking-tight">Algo no ha ido bien.</h1>
      <p className="text-ink-soft">Vuelve a intentarlo. Si el problema sigue, escríbenos y lo revisamos.</p>
      <button type="button" onClick={retry} className={buttonStyles.primary}>
        Reintentar
      </button>
    </div>
  );
}
