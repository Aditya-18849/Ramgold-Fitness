"use client";
import { useRef, type CSSProperties } from "react";
import { gsap, MOTION, useGSAP } from "@/lib/gsap";
import { business } from "@/lib/business";

/** Type size, in vw, at which each word spans the viewport in Anton. */
const fit = [24, 14.2, 17.6];

/**
 * Scroll loads a barbell, one pair of plates per word. The word sits behind
 * the metal and its outline in front, so the bar passes through the type.
 */
export function LoadTheBar() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useGSAP(() => {
    const el = root.current!;
    const cv = canvas.current!;
    const state = { p: 0 };
    const mm = gsap.matchMedia();

    mm.add(MOTION, () => {
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.7 },
      });
      tl.to(state, { p: 1, duration: 1 }, 0);
      gsap.utils.toArray<HTMLElement>("[data-word]", el).forEach((w, i) => {
        const at = 0.02 + i * 0.26;
        const solid = w.querySelector("[data-solid]");
        const line = w.querySelector("[data-line]");
        tl.fromTo(solid, { clipPath: "inset(0% 100% 0% 0%)", xPercent: 4 }, { clipPath: "inset(0% 0% 0% 0%)", xPercent: 0, duration: 0.12, ease: "power2.out" }, at);
        tl.fromTo(line, { autoAlpha: 0, xPercent: -4 }, { autoAlpha: 1, xPercent: 0, duration: 0.12, ease: "power2.out" }, at);
        tl.to(solid, { clipPath: "inset(0% 0% 0% 100%)", duration: 0.08, ease: "power2.in" }, at + 0.19);
        tl.to(line, { autoAlpha: 0, xPercent: 4, duration: 0.07 }, at + 0.19);
      });
      tl.fromTo("[data-end]", { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.1, ease: "power2.out" }, 0.86);
    });
    mm.add("(prefers-reduced-motion: reduce)", () => {
      state.p = 1;
      gsap.set("[data-word]", { display: "none" });
    });

    let live = true;
    let raf = 0;
    let visible = false;
    let loading = false;
    let scene: ReturnType<typeof import("./barScene").createBarScene> | null = null;
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

    const frame = (t: number) => {
      raf = 0;
      if (!live || !visible || !scene) return;
      pointer.x += (pointer.tx - pointer.x) * 0.06;
      pointer.y += (pointer.ty - pointer.y) * 0.06;
      scene.resize();
      scene.render(state.p, t / 1000, pointer.x, pointer.y);
      raf = requestAnimationFrame(frame);
    };
    const start = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const load = async () => {
      loading = true;
      try {
        const [{ createBarScene }] = await Promise.all([import("./barScene"), document.fonts?.ready]);
        if (!live) return;
        scene = createBarScene(cv);
        cv.style.opacity = "1";
        start();
      } catch {
        // No WebGL: the type sequence still carries the section.
        cv.style.display = "none";
      }
    };
    // Fetch three.js shortly before it is needed, and only draw while it is on screen.
    const fetcher = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !loading) void load();
    }, { rootMargin: "60% 0px" });
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && scene) start();
    });
    fetcher.observe(el);
    io.observe(el);
    const lost = () => {
      visible = false;
      cv.style.display = "none";
    };
    cv.addEventListener("webglcontextlost", lost);

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointer.tx = (e.clientX / innerWidth) * 2 - 1;
      pointer.ty = (e.clientY / innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      live = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      fetcher.disconnect();
      cv.removeEventListener("webglcontextlost", lost);
      window.removeEventListener("pointermove", move);
      scene?.dispose();
    };
  }, { scope: root });

  return (
    <section ref={root} className="bar-stage relative bg-ink" aria-label={business.tagline.join(", ")}>
      <div className="sticky top-0 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(60%_55%_at_50%_58%,#241b0c_0%,transparent_100%)]" />
        {business.tagline.map((word, i) => (
          <div key={word} data-word aria-hidden="true" style={{ "--fit": fit[i] } as CSSProperties}>
            <span data-solid className="bar-word text-bone" style={{ clipPath: "inset(0 100% 0 0)" }}>{word}</span>
            <span data-line className="bar-word outline-type z-20 opacity-0">{word}</span>
          </div>
        ))}
        <canvas ref={canvas} className="absolute inset-0 z-10 h-full w-full opacity-0 transition-opacity duration-1000" aria-hidden="true" />
        <div data-end className="gutter bar-end absolute inset-x-0 bottom-[max(9svh,5.5rem)] z-20 lg:bottom-auto lg:left-[54%] lg:right-0 lg:top-1/2 lg:-translate-y-1/2 lg:pl-0">
          <p className="display display-md">The bar is loaded.</p>
          <p className="aside mt-3 text-gold-hi">The rest is up to you.</p>
          <a href="#membership" className="link link-on mt-5 font-semibold">Ask about membership</a>
        </div>
      </div>
    </section>
  );
}
