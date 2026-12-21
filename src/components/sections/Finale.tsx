"use client";
import Image from "next/image";
import { useRef } from "react";
import { DRIFT_MOTION, gsap, useGSAP } from "@/lib/gsap";
import { business } from "@/lib/business";
import { media } from "@/lib/media";
import { Lines } from "@/components/animations/Lines";
import { Rise } from "@/components/animations/Rise";
import { Arrow } from "@/components/ui/Arrow";

export function Finale() {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(DRIFT_MOTION, () => {
      // Light finds the shoulder as the section arrives.
      gsap.fromTo("[data-light]", { opacity: 0.1, scale: 1.18 }, { opacity: 1, scale: 1, ease: "none", scrollTrigger: { trigger: root.current, start: "top 80%", end: "top top", scrub: 0.5 } });
    });
  }, { scope: root });

  return (
    <div ref={root}>
      <section className="relative flex min-h-[112svh] items-end overflow-hidden border-t border-line bg-ink pb-[clamp(4rem,8vw,8rem)] pt-40 lg:min-h-svh">
        <div data-light className="absolute inset-0 max-lg:bottom-[24%] lg:left-[38%]">
          <Image src={media.finale.src} alt={media.finale.alt} fill sizes="(max-width: 1023px) 110vw, 64vw" quality={82} className="object-cover object-[30%_78%] lg:object-[50%_66%]" />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,#080808,transparent_45%),linear-gradient(0deg,#080808,transparent_35%)] max-lg:bg-[linear-gradient(0deg,#080808_2%,transparent_55%,#080808_100%)]" />
        </div>
        <div className="gutter relative w-full">
          <Lines className="display display-xl" shift={[-6, 0, 5]} lines={["The work", "starts", <span key="y" className="metal">with you.</span>]} />
          <Rise className="mt-8 flex flex-col items-start gap-8 lg:flex-row lg:items-center lg:gap-12">
            <p className="aside">Your journey. Your ambition. Your next level.</p>
            <a href={business.instagram.url} target="_blank" rel="noopener noreferrer" className="btn btn-gold max-sm:w-full max-sm:!px-4">Join the RamGold community <Arrow className="max-[380px]:hidden" /></a>
          </Rise>
        </div>
      </section>
    </div>
  );
}
