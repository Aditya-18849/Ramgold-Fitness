"use client";
import { useRef } from "react";
import { gsap, MOTION, useGSAP } from "@/lib/gsap";
import { business } from "@/lib/business";
import { Lines } from "@/components/animations/Lines";
import { Rise } from "@/components/animations/Rise";
import { Emblem } from "@/components/ui/Brand";
import { Arrow } from "@/components/ui/Arrow";

const floors = [
  { y: 156, label: "3", lit: true },
  { y: 286, label: "2" },
  { y: 416, label: "1" },
  { y: 546, label: "G" },
];

/** Street elevation drawn from the address alone: third floor, facing the stadium. */
function Elevation() {
  return (
    <figure>
      <div className="relative">
        <svg viewBox="0 0 640 760" className="block w-full" role="img" aria-label="Drawing of a building with its third floor lit, opposite the Old Stadium">
          <defs>
            <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#080808" /><stop offset="1" stopColor="#080808" stopOpacity="0" /></linearGradient>
            <linearGradient id="glow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f1dca4" /><stop offset="1" stopColor="#b98a34" /></linearGradient>
            <radialGradient id="spill"><stop offset="0" stopColor="#c9a34a" stopOpacity=".34" /><stop offset="1" stopColor="#c9a34a" stopOpacity="0" /></radialGradient>
          </defs>
          <ellipse data-lit cx="330" cy="220" rx="330" ry="210" fill="url(#spill)" />
          <g fill="none" stroke="#80662e" strokeWidth="1.5">
            <path data-draw pathLength={1} d="M110 676V20M550 676V20" />
            {[156, 286, 416, 546].map((y) => <path key={y} data-draw pathLength={1} d={`M96 ${y}H564`} strokeWidth="3" />)}
          </g>
          {floors.map((f) => (
            <g key={f.label}>
              {Array.from({ length: 6 }, (_, i) => (
                <rect key={i} {...(f.lit ? { "data-lit": true } : {})} x={134 + i * 66} y={f.y + 24} width="50" height="82" fill={f.lit ? "url(#glow)" : "#131210"} stroke={f.lit ? "none" : "#3b3018"} strokeWidth="1.5" />
              ))}
              <text x="66" y={f.y + 78} fill={f.lit ? "#e3c477" : "#8b8880"} fontSize={f.lit ? 46 : 28} textAnchor="middle" className="font-display">{f.label}</text>
            </g>
          ))}
          <rect x="60" y="0" width="560" height="120" fill="url(#fade)" />
          <path data-draw pathLength={1} d="M20 676H620" stroke="#c9a34a" strokeWidth="3" />
          <g fill="none" stroke="#a6a6a6" strokeWidth="1.5" strokeDasharray="22 16"><path d="M20 712H620" /></g>
        </svg>
        <div data-lit className="absolute left-[51.500%] top-[23.500%] flex w-[21%] -translate-x-1/2 flex-col items-center bg-ink px-[3%] py-[2.5%]">
          <Emblem className="w-full" />
        </div>
      </div>
      <figcaption className="small mt-3 flex justify-between gap-6 text-ash">
        <span>Old Stadium opposite</span>
        <span className="text-right">Illustration, not to scale</span>
      </figcaption>
    </figure>
  );
}

export function Location() {
  const root = useRef<HTMLElement>(null);
  const { directionsUrl, embedUrl } = business.maps;

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION, () => {
      if (!root.current!.querySelector("[data-elevation] svg")) return;
      const tl = gsap.timeline({ scrollTrigger: { trigger: "[data-elevation]", start: "top 72%", once: true } });
      tl.fromTo("[data-draw]", { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.4, stagger: 0.1, ease: "power2.inOut" })
        .fromTo("[data-lit]", { opacity: 0 }, { opacity: 1, duration: 0.14, stagger: 0.09, ease: "none" }, 1.1);
    });
  }, { scope: root });

  return (
    <section ref={root} id="location" className="relative overflow-hidden border-t border-line bg-ink py-[var(--section)]">
      <div className="gutter grid items-end gap-14 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-7">
          <Lines
            className="display display-lg"
            shift={[-5, -2, 0, 2]}
            lines={["Find your", "space.", <span key="f" className="metal">Find your</span>, <span key="s" className="metal">strength.</span>]}
          />
          <Rise className="mt-12 grid gap-10 sm:grid-cols-2">
            <address className="not-italic">
              <p className="text-xl font-bold">{business.name}</p>
              <p className="mt-2 leading-[1.75] text-[#d6d2c9]">
                {business.address.lines.map((l) => <span key={l} className="block">{l}</span>)}
              </p>
              {business.opening.show && <p className="mt-4 text-gold-hi">{business.opening.label}: {business.opening.date}</p>}
            </address>
            <div className="flex flex-col items-start gap-4">
              {directionsUrl ? (
                <a href={directionsUrl} target="_blank" rel="noopener noreferrer" className="btn btn-gold">Get directions <Arrow /></a>
              ) : (
                <a href={`tel:${business.phones[0].tel}`} className="btn btn-gold">Call for directions</a>
              )}
              <a href="#enquire" className="btn btn-line">Send an enquiry <Arrow /></a>
              {!directionsUrl && <p className="small max-w-[19rem] text-ash">The map link will appear here once RamGold confirms its Google Maps listing.</p>}
            </div>
          </Rise>
        </div>
        <div data-elevation className="lg:col-span-5">
          {embedUrl ? (
            <iframe src={embedUrl} title={`Map showing ${business.name}`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="aspect-[4/5] w-full border-0 grayscale" />
          ) : (
            <Elevation />
          )}
        </div>
      </div>
    </section>
  );
}
