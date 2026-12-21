"use client";
import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";

/** A gold label that follows the pointer over elements carrying `data-cursor`. */
export function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) return;
    const el = ref.current!;
    gsap.set(el, { xPercent: -50, yPercent: -50, scale: 0.4 });
    const x = gsap.quickTo(el, "x", { duration: 0.45, ease: "power3" });
    const y = gsap.quickTo(el, "y", { duration: 0.45, ease: "power3" });
    let active = false;
    const move = (e: PointerEvent) => {
      const host = (e.target as Element).closest?.<HTMLElement>("[data-cursor]");
      x(e.clientX); y(e.clientY + 4);
      if (!!host !== active) {
        active = !!host;
        if (host) el.firstElementChild!.textContent = host.dataset.cursor!;
        gsap.to(el, { autoAlpha: active ? 1 : 0, scale: active ? 1 : 0.4, duration: 0.5, overwrite: "auto" });
      }
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);
  return (
    <div ref={ref} className="cursor grid size-24 place-items-center rounded-full bg-gold text-center text-sm font-bold leading-tight text-ink" aria-hidden="true">
      <span />
    </div>
  );
}
