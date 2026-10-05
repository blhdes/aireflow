"use client";

import { ImagePlus } from "lucide-react";
import { useActionState } from "react";
import { uploadInstallerPhoto } from "@/app/actions/installers";
import type { PhotoUploadState } from "@/lib/installer-schema";
import { buttonStyles } from "@/lib/styles";
import { controlProps, Field, fieldError, FormNotice } from "./form-fields";

const initialState: PhotoUploadState = {};

export function PhotoUploader() {
  const [state, action, pending] = useActionState(uploadInstallerPhoto, initialState);

  return (
    <form action={action} className="flex flex-col gap-5">
      <FormNotice state={state} />
      <Field
        label="Foto de un trabajo"
        name="photo"
        hint="JPG, PNG o WebP de hasta 10 MB. Al subirla quitamos la ubicación y los datos de la cámara."
        error={fieldError(state, "photo")}
      >
        <input
          id="photo"
          name="photo"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          required
          className="text-sm text-ink-soft file:mr-4 file:rounded-full file:border-0 file:bg-ink file:px-4 file:py-2 file:text-sm file:font-medium file:text-canvas"
        />
      </Field>
      <Field label="Descripción" name="caption" error={fieldError(state, "caption")}>
        <input
          {...controlProps(state, "caption")}
          maxLength={120}
          placeholder="Ej.: Split de 3,5 kW en un salón de Gràcia"
          required
        />
      </Field>
      <button type="submit" disabled={pending} className={`${buttonStyles.glass} self-start`}>
        <ImagePlus aria-hidden="true" className="size-4" />
        {pending ? "Subiendo…" : "Subir foto"}
      </button>
    </form>
  );
}
