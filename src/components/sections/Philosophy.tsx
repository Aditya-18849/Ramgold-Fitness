"use client";
import Image from "next/image";
import { useRef } from "react";
import { DRIFT_MOTION, gsap, MOTION, useGSAP } from "@/lib/gsap";
import type { Interest } from "@/lib/business";
import { media } from "@/lib/media";
import { Lines } from "@/components/animations/Lines";
import { Arrow } from "@/components/ui/Arrow";
import { useEnquiry } from "@/components/membership/EnquiryProvider";

const panels: { n: string; title: string; copy: string; ask: string; interest: Interest; photo: (typeof media)[keyof typeof media]; pos: string }[] = [
  { n: "01", title: "Strength", copy: "A focus on developing strength and improving physical fitness.", ask: "Ask about strength", interest: "Strength", photo: media.strength, pos: "object-[50%_40%]" },
  { n: "02", title: "Transformation", copy: "A space for individuals pursuing meaningful fitness progress.", ask: "Ask about transformation", interest: "Transformation", photo: media.transformation, pos: "object-[50%_35%]" },
  { n: "03", title: "Modern facility", copy: "A premium gym environment featuring modern equipment.", ask: "Ask about visiting", interest: "Visiting the club", photo: media.facility, pos: "object-[62%_50%]" },
];

export function Philosophy() {
  const root = useRef<HTMLElement>(null);
  const { prefill } = useEnquiry();

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION, () => {
      gsap.utils.toArray<HTMLElement>(".panel", root.current).forEach((p, i) => {
        const wide = innerWidth >= 1024;
        const trigger = wide ? root.current!.querySelector(".panels")! : p;
        const at = { trigger, start: "top 78%", once: true };
        const delay = wide ? i * 0.14 : 0;
        gsap.fromTo(p, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.5, ease: "expo.inOut", delay, scrollTrigger: at });
        gsap.fromTo(p.querySelector("[data-num]"), { yPercent: 60, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 1.3, delay: delay + 0.7, scrollTrigger: at });
      });
    });
    mm.add(DRIFT_MOTION, () => {
      gsap.utils.toArray<HTMLElement>(".panel", root.current).forEach((p) => {
        gsap.fromTo(p.querySelector("[data-drift]"), { yPercent: -5 }, { yPercent: 5, ease: "none", scrollTrigger: { trigger: p, start: "top bottom", end: "bottom top", scrub: true } });
      });
    });
  }, { scope: root });

  return (
    <section ref={root} className="relative bg-ink pb-[var(--section)] pt-[clamp(4rem,8vw,8rem)]">
      <div className="gutter mb-10 lg:mb-0 lg:pb-10">
        <Lines className="display display-md" lines={["What we", "train for"]} />
      </div>
      <div className="panels px-[var(--gutter)] lg:-mt-36 lg:pl-[calc(var(--gutter)+10vw)] xl:pl-[calc(var(--gutter)+18vw)]">
        {panels.map((p) => (
          <a key={p.n} href="#enquire" onClick={() => prefill({ interest: p.interest })} data-cursor="Enquire" className="panel group block">
            <div data-drift className="absolute -inset-y-[6%] inset-x-0">
              <Image src={p.photo.src} alt={p.photo.alt} fill sizes="(max-width: 1023px) 92vw, 42vw" className={`object-cover ${p.pos}`} />
            </div>
            <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(8,8,8,.94),rgba(8,8,8,.1)_48%,rgba(8,8,8,.2))]" />
            <span data-num aria-hidden="true" className="display outline-type absolute left-5 top-5 text-[clamp(6rem,9vw,10.5rem)] lg:left-7 lg:top-6">{p.n}</span>
            <div className="absolute inset-x-0 bottom-0 p-5 lg:p-7">
              <h3 className="display whitespace-nowrap text-[clamp(2.4rem,11vw,4rem)] lg:text-[clamp(1.6rem,2.6vw,3.9rem)]">{p.title}</h3>
              <p className="mt-3 max-w-[22rem] text-[#d6d2c9]">{p.copy}</p>
              <span className="panel-more mt-5 inline-flex items-center gap-4 text-sm font-bold text-gold-hi">{p.ask} <Arrow /></span>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
