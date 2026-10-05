import { Trash2 } from "lucide-react";
import Image from "next/image";
import { deleteInstallerPhoto } from "@/app/actions/installers";
import { mediaUrl, type OwnInstaller } from "@/lib/installers";

type Photo = OwnInstaller["photos"][number];

/** Photos with a delete button, for the installer's own panel. */
export function PhotoGrid({ photos }: { photos: Photo[] }) {
  if (photos.length === 0) {
    return <p className="text-sm text-ink-soft">Aún no has subido fotos. Los clientes las ven en tu perfil.</p>;
  }

  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {photos.map((photo) => (
        <li key={photo.id} className="flex flex-col gap-2">
          <Image
            src={mediaUrl(photo.storageKey)}
            alt={photo.caption}
            width={photo.width}
            height={photo.height}
            sizes="(min-width: 1024px) 320px, (min-width: 640px) 50vw, 100vw"
            className="aspect-[4/3] w-full rounded-2xl object-cover"
          />
          <div className="flex items-start justify-between gap-3">
            <p className="text-sm text-ink-soft">{photo.caption}</p>
            <form action={deleteInstallerPhoto}>
              <input type="hidden" name="photoId" value={photo.id} />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 text-sm text-ink-faint underline-offset-4 hover:text-ink hover:underline"
              >
                <Trash2 aria-hidden="true" className="size-4" />
                Borrar
              </button>
            </form>
          </div>
        </li>
      ))}
    </ul>
  );
}
