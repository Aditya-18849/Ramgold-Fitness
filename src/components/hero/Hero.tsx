"use client";
import { Fragment, useRef } from "react";
import { DRIFT_MOTION, gsap, MOTION, useGSAP } from "@/lib/gsap";
import { business } from "@/lib/business";
import { Arrow } from "@/components/ui/Arrow";
import { HeroIron } from "./HeroIron";
import { ENTER } from "./Intro";

const headline = [
  { text: "Built for" },
  { text: "strength.", metal: true },
  { text: "Driven by" },
  { text: "transformation.", metal: true },
];

export function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION, () => {
      const rise = gsap.timeline({ paused: true });
      rise
        .fromTo(".hero-title .mask > span", { yPercent: 112, rotate: 3, transformOrigin: "0 100%" }, { yPercent: 0, rotate: 0, duration: 1.5, stagger: 0.09 }, 0.2)
        .fromTo(".hero-title .metal", { "--sheen": "100%" }, { "--sheen": "0%", duration: 2.6, ease: "power2.inOut" }, 0.5)
        .fromTo("[data-soft]", { autoAlpha: 0, y: 22 }, { autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.09 }, 0.75);
      const play = () => {
        rise.play();
      };
      if (document.documentElement.classList.contains("hero-in")) play();
      else window.addEventListener(ENTER, play, { once: true });

      return () => window.removeEventListener(ENTER, play);
    });
    mm.add("(prefers-reduced-motion: no-preference) and (max-width: 767px) and (min-height: 35rem)", () => {
      gsap.to("[data-dim]", { opacity: 0.85, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: "+=100%", scrub: true } });
    });
    mm.add(`${DRIFT_MOTION} and (min-height: 35rem)`, () => {
      // Leaving: lines part, the lights go down, the next section slides over.
      const leave = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: root.current, start: "top top", end: "+=100%", scrub: true } });
      leave
        .to("[data-dim]", { opacity: 0.85 }, 0)
        .to("[data-copy]", { yPercent: -14 }, 0);
      gsap.utils.toArray<HTMLElement>(".hero-title .mask").forEach((l, i) => leave.to(l, { xPercent: i % 2 ? 7 : -5 }, 0));

      gsap.fromTo("[data-drop]", { yPercent: -100 }, { yPercent: 100, duration: 1.9, ease: "power2.inOut", repeat: -1, repeatDelay: 0.3 });
    });
  }, { scope: root });

  return (
    <section ref={root} id="home" className="hero overflow-hidden bg-ink">
      <div className="absolute inset-0 bg-[radial-gradient(48%_60%_at_74%_36%,rgba(201,163,74,.13),transparent)]" />
      <HeroIron />
      <div className="absolute inset-0 bg-[linear-gradient(0deg,#080808_2%,rgba(8,8,8,.55)_32%,transparent_62%)] lg:bg-[linear-gradient(0deg,#080808,transparent_30%)]" />

      <div data-copy className="gutter hero-copy absolute inset-0 flex flex-col justify-end pb-[max(3rem,env(safe-area-inset-bottom))] lg:pb-[7svh]">
        <p data-soft data-hero className="mb-[2.2svh] text-[0.8125rem] font-semibold uppercase tracking-[0.12em] text-gold-hi sm:text-sm">
          Premium Fitness Club · Balasore
        </p>
        <h1 data-hero className="display hero-title -ml-[0.03em]">
          {headline.map((l) => (
            <Fragment key={l.text}>
              <span className="mask"><span><span className={l.metal ? "metal" : ""}>{l.text}</span></span></span>{" "}
            </Fragment>
          ))}
        </h1>
        <div className="mt-[3svh] flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
          <div className="hero-row flex flex-col gap-[2.6svh] lg:flex-row lg:items-center lg:gap-10">
            <p data-soft data-hero className="max-w-[27rem] text-pretty text-[0.9875rem] leading-relaxed text-[#d6d2c9] lg:text-[1.0625rem]">
              Your fitness journey deserves an environment built around ambition, strength and progress.
            </p>
            <div data-soft data-hero className="flex flex-wrap items-center gap-x-7 gap-y-2 lg:flex-nowrap">
              <a href="#membership" className="btn btn-gold">Explore membership <Arrow /></a>
              <a href="#about" className="link link-on whitespace-nowrap text-sm font-bold uppercase tracking-[0.04em]">Discover RamGold</a>
            </div>
          </div>
          <div data-soft data-hero className="hidden items-end gap-6 text-sm leading-snug xl:flex">
            <p className="whitespace-nowrap text-right">
              Balasore, Odisha
              {business.opening.show && (
                <>
                  <br />
                  <span className="text-gold-hi">{business.opening.label}: {business.opening.date}</span>
                </>
              )}
            </p>
            <span className="relative block h-16 w-px overflow-hidden bg-white/20" aria-hidden="true">
              <i data-drop className="absolute inset-0 bg-gold-hi" />
            </span>
          </div>
        </div>
      </div>
      <div data-dim className="pointer-events-none absolute inset-0 bg-ink opacity-0" />
    </section>
  );
}
