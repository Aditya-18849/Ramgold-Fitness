import { runHero, type Message } from "./heroLoop";

// Building the scene takes a moment. Doing it here keeps the page responsive.
let hero: ReturnType<typeof runHero> | null = null;
self.onmessage = (e: MessageEvent<Message>) => {
  const m = e.data;
  if (m.type === "start") {
    hero = runHero(m.canvas, m);
    hero.then(() => self.postMessage("ready"), () => self.postMessage("failed"));
  } else if (m.type === "frame") void hero?.then((h) => h.frame(m.frame), () => {});
  else void hero?.then((h) => h.state(m), () => {});
};
