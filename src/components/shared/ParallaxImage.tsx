"use client";

import Image from "next/image";
import { useRef, useEffect } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { cn } from "@/lib/utils";

type Props = {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  sizes?: string;
  priority?: boolean;
  /** Parallax range in % of image height (both directions, e.g. 8 => -8..8) */
  strength?: number;
  /** Scale applied during scroll for added depth */
  zoom?: number;
  caption?: string;
};

/**
 * Image inside an overflow-hidden frame with a gentle scroll-linked parallax.
 * The image is over-sized 8% around the frame so translation never exposes edges.
 */
export default function ParallaxImage({
  src,
  alt,
  className,
  imgClassName,
  sizes = "100vw",
  priority = false,
  strength = 7,
  zoom = 0.0,
  caption,
}: Props) {
  const frameRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame || prefersReducedMotion()) return;

    const img = frame.querySelector("img");
    if (!img) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        img,
        { yPercent: -strength, scale: 1.08 + zoom },
        {
          yPercent: strength,
          scale: 1.08 + zoom,
          ease: "none",
          scrollTrigger: {
            trigger: frame,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        }
      );
    }, frame);

    return () => ctx.revert();
  }, [strength, zoom]);

  return (
    <figure className={cn("relative overflow-hidden", className)}>
      <div ref={frameRef} className="absolute inset-0">
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          className={cn("object-cover will-change-transform", imgClassName)}
          style={{ transform: "scale(1.08)" }}
        />
      </div>
      {caption && (
        <figcaption className="absolute bottom-4 left-4 z-10 bg-ink/70 px-3 py-1.5 text-[10.5px] font-bold uppercase tracking-label text-ivory backdrop-blur-sm">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
