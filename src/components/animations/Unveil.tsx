"use client";
import Image from "next/image";
import { useRef } from "react";
import { gsap, DRIFT_MOTION, MOTION, useGSAP } from "@/lib/gsap";
import type { Photo } from "@/lib/media";

type Props = { photo: Photo; sizes: string; className?: string; imgClassName?: string; from?: "left" | "right" | "bottom"; drift?: number };
const clips = { left: "inset(0% 100% 0% 0%)", right: "inset(0% 0% 0% 100%)", bottom: "inset(100% 0% 0% 0%)" };

/** Photograph that wipes open on entry, then drifts within its frame. */
export function Unveil({ photo, sizes, className = "", imgClassName = "", from = "bottom", drift = 9 }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION, () => {
      const el = ref.current!, clip = el.firstElementChild!;
      gsap.fromTo(clip, { clipPath: clips[from] }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.7, ease: "expo.inOut", scrollTrigger: { trigger: el, start: "top 82%", once: true } });
    });
    mm.add({ drifts: DRIFT_MOTION, desktop: `${DRIFT_MOTION} and (min-width: 1024px)` }, (c) => {
      if (!c.conditions!.drifts) return;
      const d = c.conditions!.desktop ? drift : drift / 2;
      const el = ref.current!, img = el.querySelector("img")!;
      gsap.fromTo(img, { yPercent: -d / 2, scale: 1 + d / 50 }, { yPercent: d / 2, scale: 1 + d / 80, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
    });
  }, { scope: ref });
  return (
    <div ref={ref} className={className}>
      <div className="relative h-full overflow-hidden">
        <Image src={photo.src} alt={photo.alt} fill sizes={sizes} quality={82} className={`object-cover ${imgClassName}`} />
      </div>
    </div>
  );
}
