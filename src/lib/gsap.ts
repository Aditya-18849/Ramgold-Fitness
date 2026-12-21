"use client";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);
gsap.defaults({ ease: "expo.out", duration: 1.2 });
ScrollTrigger.config({ ignoreMobileResize: true });

export const MOTION = "(prefers-reduced-motion: no-preference)";
/** Scroll-linked drift starts at tablet size. Phones get entrances only. */
export const DRIFT_MOTION = "(prefers-reduced-motion: no-preference) and (min-width: 768px)";
export const DESKTOP_MOTION = "(prefers-reduced-motion: no-preference) and (min-width: 1024px) and (hover: hover)";
export { gsap, ScrollTrigger, useGSAP };
