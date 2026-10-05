"use client";

import { ImagePlus } from "lucide-react";
import { useActionState } from "react";
import { uploadInstallerAvatar } from "@/app/actions/installers";
import type { InstallerKind } from "@/lib/domain";
import type { AvatarUploadState } from "@/lib/installer-schema";
import { buttonStyles } from "@/lib/styles";
import { Field, fieldError, FormNotice } from "../form-fields";

const initialState: AvatarUploadState = {};

const HINTS: Record<InstallerKind, string> = {
  autonomo: "Una foto tuya en la que se te vea bien la cara. La recortamos en círculo.",
  empresa: "El logotipo de tu empresa. Lo mostramos entero sobre fondo blanco.",
};

export function AvatarUploader({ kind }: { kind: InstallerKind }) {
  const [state, action, pending] = useActionState(uploadInstallerAvatar, initialState);

  return (
    <form action={action} className="flex flex-col gap-5">
      <FormNotice state={state} />
      <Field
        label={kind === "autonomo" ? "Foto de perfil" : "Logotipo"}
        name="avatar"
        hint={`${HINTS[kind]} JPG, PNG o WebP de hasta 10 MB.`}
        error={fieldError(state, "avatar")}
      >
        <input
          id="avatar"
          name="avatar"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          required
          className="text-sm text-ink-soft file:mr-4 file:rounded-full file:border-0 file:bg-ink file:px-4 file:py-2 file:text-sm file:font-medium file:text-canvas"
        />
      </Field>
      <button type="submit" disabled={pending} className={`${buttonStyles.glass} self-start`}>
        <ImagePlus aria-hidden="true" className="size-4" />
        {pending ? "Subiendo…" : "Subir imagen"}
      </button>
    </form>
  );
}
