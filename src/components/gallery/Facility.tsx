"use client";
import Image from "next/image";
import { useRef } from "react";
import { DESKTOP_MOTION, gsap, useGSAP } from "@/lib/gsap";
import { business } from "@/lib/business";
import { gallery } from "@/lib/media";
import { Lines } from "@/components/animations/Lines";

/**
 * On desktop the pointer steers the reel: move right to go deeper, left to come
 * back. Page scroll plays no part. Arrow keys do the same from the keyboard.
 * Elsewhere it is a native swipe carousel.
 */
export function Facility() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(DESKTOP_MOTION, () => {
      const el = root.current!;
      const tr = track.current!;
      const reel = el.querySelector<HTMLElement>(".reel")!;
      const stage = el.firstElementChild as HTMLElement;
      const clamp = gsap.utils.clamp(0, 1);
      const shots = gsap.utils.toArray<HTMLElement>(".shot", el).map((s) => ({
        el: s, left: 0, width: 0,
        pan: gsap.quickSetter(s.querySelector("[data-pan]"), "xPercent"),
        title: gsap.quickSetter(s.querySelector("[data-title]"), "xPercent"),
      }));
      const setX = gsap.quickSetter(tr, "x", "px");
      const setBar = gsap.quickSetter(el.querySelector("[data-progress]"), "scaleX");
      const at = { p: 0 }; // where the reel is, 0 to 1
      let goal = 0;        // where it is heading
      let view = 0, distance = 0;

      const render = () => {
        const x = -distance * at.p;
        setX(x);
        setBar(at.p);
        for (const s of shots) {
          const travelled = view - (s.left + x);
          s.pan(-7 + 14 * clamp(travelled / (view + s.width)));
          s.title(45 * (1 - clamp(travelled / ((view + s.width) / 2))));
        }
      };
      const measure = () => {
        view = document.documentElement.clientWidth;
        distance = Math.max(0, tr.scrollWidth - view);
        const origin = tr.getBoundingClientRect().left;
        for (const s of shots) {
          const r = s.el.getBoundingClientRect();
          s.left = r.left - origin;
          s.width = r.width;
        }
        render();
      };
      const glide = gsap.quickTo(at, "p", { duration: 1.1, ease: "power3", onUpdate: render });
      const go = (p: number) => {
        goal = clamp(p);
        glide(goal);
      };

      // The pointer takes hold of the reel where it enters, so nothing jumps.
      // From there the screen edges are always the two ends of the reel.
      let hold: { x: number; p: number } | null = null;
      const EDGE = 0.06;
      const move = (e: PointerEvent) => {
        if (e.pointerType === "touch") {
          if (hold) go(hold.p - (e.clientX - hold.x) / (distance || 1));
          return;
        }
        const x = clamp((e.clientX / view - EDGE) / (1 - 2 * EDGE));
        hold ??= { x: gsap.utils.clamp(0.3, 0.7, x), p: goal };
        go(x < hold.x ? (hold.p * x) / hold.x : hold.p + ((1 - hold.p) * (x - hold.x)) / (1 - hold.x));
      };
      const press = (e: PointerEvent) => {
        if (e.pointerType === "touch") hold = { x: e.clientX, p: goal };
      };
      const release = () => {
        hold = null;
      };
      const key = (e: KeyboardEvent) => {
        const next = { ArrowRight: goal + 1 / shots.length, ArrowLeft: goal - 1 / shots.length, Home: 0, End: 1 }[e.key];
        if (next === undefined) return;
        e.preventDefault();
        hold = null;
        go(next);
      };

      el.classList.add("travel");
      measure();
      const ro = new ResizeObserver(measure);
      ro.observe(stage);
      ro.observe(tr);
      stage.addEventListener("pointermove", move);
      stage.addEventListener("pointerdown", press);
      stage.addEventListener("pointerleave", release);
      stage.addEventListener("pointercancel", release);
      reel.addEventListener("keydown", key);
      return () => {
        ro.disconnect();
        stage.removeEventListener("pointermove", move);
        stage.removeEventListener("pointerdown", press);
        stage.removeEventListener("pointerleave", release);
        stage.removeEventListener("pointercancel", release);
        reel.removeEventListener("keydown", key);
        gsap.killTweensOf(at);
        gsap.set([tr, "[data-pan]", "[data-title]", "[data-progress]"], { clearProps: "transform" });
        el.classList.remove("travel");
      };
    });
  }, { scope: root });

  return (
    <section ref={root} id="experience" className="relative border-y border-line bg-coal py-[clamp(4.5rem,9vw,8rem)] lg:py-0">
      <div className="lg:flex lg:h-svh lg:flex-col lg:justify-center lg:overflow-hidden">
        <div ref={track} className="reel-track lg:flex lg:h-[74svh] lg:items-stretch">
          <div className="gutter mb-10 lg:mb-0 lg:flex lg:w-[42vw] lg:flex-none lg:flex-col lg:justify-between lg:pr-[4vw]">
            <Lines className="display display-lg" lines={["Step", <span key="i" className="metal">inside.</span>]} />
            <div className="mt-6">
              <p className="lede">Low light, warm metal, heavy iron. This is the mood.</p>
              {business.imageryNote && <p className="small mt-5 border-l-2 border-gold pl-4 text-ash">{business.imageryNote}</p>}
            </div>
          </div>
          <div className="reel lg:!pl-0" role="region" aria-label="Facility gallery" tabIndex={0}>
            {gallery.map((g) => (
              <figure key={g.src} className={`shot shot-${g.shape}`}>
                <div data-pan className="absolute inset-y-0 -inset-x-[8%]">
                  <Image src={g.src} alt={g.alt} fill sizes="(max-width: 767px) 96vw, (max-width: 1023px) 72vw, 80vw" className="object-cover" />
                </div>
                <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(8,8,8,.92),rgba(8,8,8,.6)_26%,transparent_55%)]" />
                <figcaption data-title className="display metal absolute bottom-3 left-5 text-[clamp(3.5rem,7.5vw,8.5rem)] lg:bottom-5 lg:left-7">{g.title}</figcaption>
              </figure>
            ))}
          </div>
        </div>
        <div className="gutter mt-8 hidden lg:block" aria-hidden="true">
          <div className="h-[2px] bg-white/10"><i data-progress className="block h-full origin-left scale-x-0 bg-gold" /></div>
        </div>
      </div>
    </section>
  );
}
