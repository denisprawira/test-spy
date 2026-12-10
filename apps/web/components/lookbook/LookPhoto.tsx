"use client";

import Link from "next/link";
import { Fragment, useRef } from "react";
import { ParallaxPhoto } from "@/components/motion/ParallaxPhoto";
import type { Crop, PhotoKey } from "@/lib/data";
import { armMorph } from "@/lib/morph";
import { cn } from "@/lib/cn";

export type LookLink = { label: string; href: string };

type Props = {
  photo: PhotoKey;
  /** What the look shows. The photo opens the first; the caption links each. */
  links: LookLink[];
  sizes: string;
  /** Size of the photo frame (width and aspect or height) */
  frameClassName: string;
  className?: string;
  crop?: Crop;
  position?: string;
  reveal?: "up" | "down" | "left" | "right";
  revealDelay?: number;
  strength?: number;
};

/**
 * A lookbook photograph with its caption. The photo is a link to the piece it
 * shows and hands itself to that page as the shared-element morph, so a look
 * opens into the item (or collection) it features.
 */
export function LookPhoto({
  photo,
  links,
  sizes,
  frameClassName,
  className,
  crop,
  position,
  reveal = "up",
  revealDelay = 0,
  strength = 0.08,
}: Props) {
  const frameRef = useRef<HTMLDivElement>(null);
  const [first] = links;

  return (
    <figure className={cn("flex flex-col gap-3.5", className)}>
      <Link
        href={first.href}
        transitionTypes={["nav-forward"]}
        onClick={() => armMorph(frameRef.current)}
        aria-label={first.label}
        className="group block outline-none"
      >
        <div
          ref={frameRef}
          data-morph
          data-cursor="View"
          className={cn(
            "relative overflow-hidden",
            "group-focus-visible:outline group-focus-visible:outline-[3px] group-focus-visible:outline-offset-2 group-focus-visible:outline-accent",
            frameClassName,
          )}
        >
          <div className="absolute inset-0 transition-transform duration-[1.6s] ease-out-expo group-hover:scale-[1.045]">
            <ParallaxPhoto
              photo={photo}
              crop={crop}
              sizes={sizes}
              position={position}
              reveal={reveal}
              revealDelay={revealDelay}
              strength={strength}
              className="absolute inset-0"
            />
          </div>
        </div>
      </Link>
      <figcaption className="type-caption text-paper">
        {links.map((l, i) => (
          <Fragment key={l.href}>
            {i > 0 && ", "}
            <Link href={l.href} className="link-grow">
              {l.label}
            </Link>
          </Fragment>
        ))}
      </figcaption>
    </figure>
  );
}
