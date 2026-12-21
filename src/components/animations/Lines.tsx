"use client";
import { createElement, Fragment, useRef, type ReactNode } from "react";
import { gsap, DRIFT_MOTION, MOTION, useGSAP } from "@/lib/gsap";

type Props = { lines: ReactNode[]; as?: "h1" | "h2" | "h3" | "p"; className?: string; id?: string; shift?: number[] };

/**
 * Heading whose lines rise out of a mask as it enters the viewport.
 * `shift` drifts individual lines sideways with scroll, in percent of width.
 */
export function Lines({ lines, as = "h2", className, id, shift }: Props) {
  const ref = useRef<HTMLHeadingElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION, () => {
      const el = ref.current!;
      gsap.from(el.querySelectorAll(".mask > span"), {
        yPercent: 112, rotate: 2.5, transformOrigin: "0 100%", duration: 1.4, stagger: 0.1,
        scrollTrigger: { trigger: el, start: "top 86%", once: true },
      });
    });
    mm.add(DRIFT_MOTION, () => {
      const el = ref.current!;
      const metal = el.querySelectorAll<HTMLElement>(".metal");
      if (metal.length) gsap.fromTo(metal, { "--sheen": "100%" }, { "--sheen": "0%", ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
    });
    if (shift) mm.add(`${MOTION} and (min-width: 1024px)`, () => {
      ref.current!.querySelectorAll<HTMLElement>(".mask").forEach((line, i) => {
        if (shift[i]) gsap.fromTo(line, { xPercent: shift[i] }, { xPercent: 0, ease: "none", scrollTrigger: { trigger: ref.current, start: "top bottom", end: "center 45%", scrub: 0.6 } });
      });
    });
  }, { scope: ref });
  return createElement(as, { ref, className, id }, lines.map((l, i) => (
    <Fragment key={i}>{i > 0 && " "}<span className="mask"><span>{l}</span></span></Fragment>
  )));
}
