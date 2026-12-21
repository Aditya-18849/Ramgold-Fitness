"use client";
import Lenis from "lenis";
import { useEffect } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";

let lenis: Lenis | null = null;

/** Scrolls to a section, using Lenis when it is running and native scrolling otherwise. */
export function scrollToId(hash: string) {
  const el = document.querySelector<HTMLElement>(hash);
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { duration: 1.5, lock: false });
  else el.scrollIntoView();
  history.replaceState(null, "", hash);
  el.setAttribute("tabindex", "-1");
  el.focus({ preventScroll: true });
  el.style.outline = "none";
}
export const holdScroll = (hold: boolean) => {
  if (hold) lenis?.stop(); else lenis?.start();
  document.documentElement.style.overflow = hold ? "hidden" : "";
};

/** Lenis on wheel input only: touch keeps the platform's own scrolling. */
export function SmoothScroll() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey) return;
      const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
      if (!a) return;
      e.preventDefault();
      scrollToId(a.getAttribute("href")!);
    };
    document.addEventListener("click", onClick);

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference) and (hover: hover)", () => {
      lenis = new Lenis({ lerp: 0.12, autoRaf: false });
      lenis.on("scroll", ScrollTrigger.update);
      const tick = (t: number) => lenis?.raf(t * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      return () => { gsap.ticker.remove(tick); lenis?.destroy(); lenis = null; };
    });
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => { document.removeEventListener("click", onClick); mm.revert(); };
  }, []);
  return null;
}
