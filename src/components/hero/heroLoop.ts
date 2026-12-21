import { createHeroScene, type Frame } from "./heroScene";

export type Setup = { frame: Frame; still: boolean; gap: number };
export type Message =
  | ({ type: "start"; canvas: OffscreenCanvas } & Setup)
  | { type: "frame"; frame: Frame }
  | { type: "state"; play: boolean; gone: number; x: number; y: number };

/** Runs the hero scene. The same loop serves the worker and the page itself. */
export async function runHero(canvas: HTMLCanvasElement | OffscreenCanvas, { frame, still, gap }: Setup) {
  const scene = createHeroScene(canvas as HTMLCanvasElement);
  scene.resize(frame);
  await scene.warm();

  const to = { play: false, gone: 0, x: 0, y: 0 };
  let live = true;
  let raf = 0;
  let last = 0;
  let age = 0;
  let x = 0;
  let y = 0;
  const draw = (now: number) => {
    raf = 0;
    if (!live || !to.play) return;
    raf = requestAnimationFrame(draw);
    if (last && now - last < gap) return;
    // Capped, so a pause (another tab, scrolled away) never skips the drop.
    if (last) age += Math.min(0.05, (now - last) / 1000);
    last = now;
    x += (to.x - x) * 0.05;
    y += (to.y - y) * 0.05;
    scene.render(age, to.gone, x, y);
  };
  // Reduced motion: one still picture, everything at rest.
  const settle = () => scene.render(60, 0, 0, 0);
  if (still) settle();

  return {
    frame(f: Frame) {
      scene.resize(f);
      if (still) settle();
      else if (!raf) scene.render(age, to.gone, x, y);
    },
    state(s: { play: boolean; gone: number; x: number; y: number }) {
      Object.assign(to, s);
      if (still || raf || !to.play) return;
      last = 0;
      raf = requestAnimationFrame(draw);
    },
    dispose() {
      live = false;
      cancelAnimationFrame(raf);
      scene.dispose();
    },
  };
}
