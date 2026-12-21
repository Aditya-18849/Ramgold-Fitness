"use client";
import { useRef, type ReactNode } from "react";
import { gsap, MOTION, useGSAP } from "@/lib/gsap";

/** Settles its direct children into place in sequence. */
export function Rise({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION, () => {
      gsap.from(ref.current!.children, { y: 34, autoAlpha: 0, duration: 1.1, stagger: 0.09, clearProps: "transform", scrollTrigger: { trigger: ref.current, start: "top 88%", once: true } });
    });
  }, { scope: ref });
  return <div ref={ref} className={className}>{children}</div>;
}
