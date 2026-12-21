"use client";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { Seal } from "@/components/ui/Brand";
import { holdScroll } from "@/components/animations/SmoothScroll";

export const ENTER = "rg:enter";

/** Light in darkness, the seal, then the screen parts. Plays once per session. */
export function Intro() {
  const root = useRef<HTMLDivElement>(null);
  const skip = useRef<() => void>(() => {});

  useGSAP(() => {
    const html = document.documentElement;
    const enter = () => {
      html.classList.add("hero-in");
      window.dispatchEvent(new Event(ENTER));
    };
    if (html.classList.contains("intro-seen")) {
      enter();
      return;
    }
    let entered = false;
    const go = () => {
      if (!entered) {
        entered = true;
        enter();
      }
    };
    const done = () => {
      go();
      holdScroll(false);
      html.classList.add("intro-seen");
      try {
        sessionStorage.setItem("rg-intro", "1");
      } catch {}
    };
    holdScroll(true);
    const tl = gsap.timeline({ onComplete: done });
    tl.set("[data-seal]", { autoAlpha: 1 })
      .fromTo("[data-beam]", { scaleX: 0, autoAlpha: 0 }, { scaleX: 1, autoAlpha: 1, duration: 0.9, ease: "power3.inOut" })
      .fromTo("[data-glow]", { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: 1.4, ease: "power2.out" }, 0.3)
      .to("[data-beam]", { autoAlpha: 0, duration: 0.5 }, 0.95)
      .fromTo("[data-ring]", { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.3, ease: "expo.inOut" }, 0.5)
      .fromTo("[data-emblem]", { clipPath: "inset(0% 100% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.9, stagger: 0.16, ease: "expo.inOut" }, 0.7)
      .fromTo("[data-name]", { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.8 }, 1.45)
      .to("[data-seal]", { autoAlpha: 0, scale: 1.06, duration: 0.5, ease: "power2.in" }, 2.35)
      .to("[data-glow]", { autoAlpha: 0, duration: 0.5 }, 2.35)
      .to("[data-half='top']", { yPercent: -100, duration: 1.1, ease: "expo.inOut" }, 2.6)
      .to("[data-half='bottom']", { yPercent: 100, duration: 1.1, ease: "expo.inOut" }, 2.6)
      .call(go, [], 2.95);
    skip.current = () => {
      tl.timeScale(3).play(Math.max(tl.time(), 2.35), false);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") skip.current();
    };
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("keydown", key);
      holdScroll(false);
    };
  }, { scope: root });

  return (
    <div ref={root} className="intro fixed inset-0 z-[90] place-items-center overflow-hidden">
      <div data-half="top" className="absolute inset-x-0 top-0 h-[50.1%] bg-black" />
      <div data-half="bottom" className="absolute inset-x-0 bottom-0 h-[50.1%] bg-black" />
      <div data-glow className="absolute size-[min(130vw,60rem)] rounded-full bg-[radial-gradient(circle,rgba(201,163,74,.2),transparent_62%)] opacity-0" />
      <div data-beam className="absolute h-px w-[min(70vw,52rem)] bg-[linear-gradient(90deg,transparent,#e3c477_50%,transparent)] opacity-0" />
      <div data-seal className="invisible relative">
        <Seal className="w-[min(60vw,17rem)]" />
      </div>
      <button type="button" onClick={() => skip.current()} className="link absolute bottom-[max(2rem,env(safe-area-inset-bottom))] right-[var(--gutter)] text-sm font-semibold text-bone">
        Skip intro
      </button>
    </div>
  );
}
