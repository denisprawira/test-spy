import Image from "next/image";
import { resolvePhoto, type Crop, type PhotoRef } from "@/lib/data";
import { cn } from "@/lib/cn";

type Props = {
  /** A key of the local photo library, or a photo from Strapi */
  photo: PhotoRef;
  /** Figma crop (percent of frame). Omit for a plain object-cover fill. */
  crop?: Crop;
  sizes: string;
  /** Above-the-fold hero: preload + eager + high priority */
  hero?: boolean;
  className?: string;
  imgClassName?: string;
  /** object-position for the uncropped case */
  position?: string;
  alt?: string;
};

/** Fills its (relative) parent. Reproduces the Figma per-slot crops exactly. */
export function Photo({ photo, crop, sizes, hero, className, imgClassName, position, alt }: Props) {
  const p = resolvePhoto(photo);
  const objectPosition = position ?? p.position;
  const img = (
    <Image
      src={p.src}
      alt={alt ?? p.alt}
      fill
      sizes={sizes}
      preload={hero}
      loading={hero ? "eager" : undefined}
      fetchPriority={hero ? "high" : undefined}
      className={cn("object-cover", imgClassName)}
      style={objectPosition ? { objectPosition } : undefined}
    />
  );
  return (
    <div className={cn("absolute inset-0 overflow-hidden", className)}>
      {crop ? (
        <div
          className="absolute"
          style={{
            width: `${crop.size}%`,
            height: `${crop.size}%`,
            left: `${crop.left}%`,
            top: `${crop.top}%`,
          }}
        >
          {img}
        </div>
      ) : (
        img
      )}
    </div>
  );
}
