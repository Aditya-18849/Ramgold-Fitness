"use client";
import { useEffect, useRef } from "react";
import type { Message, runHero, Setup } from "./heroLoop";
import { ENTER } from "./Intro";

type State = Omit<Extract<Message, { type: "state" }>, "type">;

/**
 * The dumbbells and kettlebell in the hero. Decoration only: it loads once the
 * page is idle, waits for the intro, and stops drawing when scrolled away.
 * Drawing happens in a worker where the browser allows it.
 */
export function HeroIron() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = host.current!;
    const hero = box.closest<HTMLElement>(".hero")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let live = true;
    let worker: Worker | null = null;
    let local: Awaited<ReturnType<typeof runHero>> | null = null;
    let entered = document.documentElement.classList.contains("hero-in");
    const lean = { x: 0, y: 0 };

    const frame = () => ({
      width: box.clientWidth,
      height: box.clientHeight,
      ratio: Math.min(devicePixelRatio, box.clientWidth < 1024 ? 1.25 : 1.75),
      // On upright screens the pieces fit between the header and the first line of copy.
      top: document.querySelector("header")!.offsetHeight,
      bottom: hero.querySelector<HTMLElement>(".hero-copy > p")!.offsetTop,
    });
    const state = (): State => ({ play: entered && scrollY < innerHeight, gone: Math.min(1, Math.max(0, scrollY / innerHeight)), ...lean });
    const push = () => {
      const s = state();
      worker?.postMessage({ type: "state", ...s } satisfies Message);
      local?.state(s);
    };

    // Phones draw every other frame: this motion is slow, and it saves the battery.
    const setup = (): Setup => ({ frame: frame(), still, gap: matchMedia("(hover: hover)").matches ? 0 : 28 });
    const sheet = () => {
      const cv = document.createElement("canvas");
      cv.className = "h-full w-full";
      box.replaceChildren(cv);
      return cv;
    };
    const here = async () => {
      worker?.terminate();
      worker = null;
      try {
        const { runHero } = await import("./heroLoop");
        if (!live) return;
        const cv = sheet();
        cv.addEventListener("webglcontextlost", () => box.replaceChildren());
        const made = await runHero(cv, setup());
        if (!live) return made.dispose();
        local = made;
        push();
      } catch {
        box.replaceChildren(); // No WebGL: the hero is complete without it.
      }
    };
    const load = async () => {
      await document.fonts?.ready;
      if (!live) return;
      if (typeof Worker === "undefined" || !("transferControlToOffscreen" in HTMLCanvasElement.prototype)) return here();
      worker = new Worker(new URL("./hero.worker.ts", import.meta.url), { type: "module" });
      worker.onmessage = (e) => (e.data === "failed" ? void here() : push());
      worker.onerror = () => void here();
      const canvas = sheet().transferControlToOffscreen();
      worker.postMessage({ type: "start", canvas, ...setup() } satisfies Message, [canvas]);
    };

    let idle = 0;
    let timer = 0;
    const queue = () => {
      if ("requestIdleCallback" in window) idle = requestIdleCallback(() => void load(), { timeout: 2500 });
      else timer = setTimeout(() => void load(), 400) as unknown as number;
    };
    if (document.readyState === "complete") queue();
    else window.addEventListener("load", queue, { once: true });

    const enter = () => {
      entered = true;
      push();
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || scrollY > innerHeight) return;
      lean.x = (e.clientX / innerWidth) * 2 - 1;
      lean.y = (e.clientY / innerHeight) * 2 - 1;
      push();
    };
    const size = new ResizeObserver(() => {
      if (!box.clientWidth) return;
      const f = frame();
      worker?.postMessage({ type: "frame", frame: f } satisfies Message);
      local?.frame(f);
    });
    size.observe(box);
    if (!entered) window.addEventListener(ENTER, enter, { once: true });
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("scroll", push, { passive: true });
    return () => {
      live = false;
      if (idle) cancelIdleCallback(idle);
      clearTimeout(timer);
      size.disconnect();
      window.removeEventListener("load", queue);
      window.removeEventListener(ENTER, enter);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("scroll", push);
      worker?.terminate();
      local?.dispose();
      box.replaceChildren();
    };
  }, []);

  return <div ref={host} className="pointer-events-none absolute inset-0" aria-hidden="true" />;
}
