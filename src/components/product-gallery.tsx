"use client";

import Image from "next/image";
import { useState } from "react";
import type { ProductImage } from "@/db/schema";

/** Main photo plus thumbnails. With a single photo it shows just the photo. */
export function ProductGallery({ images }: { images: ProductImage[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const active = images[activeIndex] ?? images[0];
  if (!active) return null;

  return (
    <div className="flex flex-col gap-3">
      <div className="overflow-hidden rounded-3xl bg-white">
        <Image
          src={active.src}
          alt={active.alt}
          width={active.width}
          height={active.height}
          loading="eager"
          fetchPriority="high"
          sizes="(min-width: 1024px) 640px, 100vw"
          className="h-auto w-full"
        />
      </div>

      {images.length > 1 && (
        <div className="flex gap-3" role="list" aria-label="Fotos del producto">
          {images.map((image, index) => (
            <button
              key={image.src}
              type="button"
              role="listitem"
              onClick={() => setActiveIndex(index)}
              aria-label={`Ver foto: ${image.alt}`}
              aria-current={index === activeIndex ? "true" : undefined}
              className={`w-24 overflow-hidden rounded-xl bg-white transition-opacity ${
                index === activeIndex ? "ring-2 ring-mist-deep" : "opacity-70 hover:opacity-100"
              }`}
            >
              {/* Thumbnails sit right under the main photo, so they load right away too. */}
              <Image
                src={image.src}
                alt=""
                width={image.width}
                height={image.height}
                loading="eager"
                sizes="96px"
                className="h-auto w-full"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
