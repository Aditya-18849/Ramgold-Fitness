"use client";
import { AnimatePresence, LazyMotion, useReducedMotion } from "framer-motion";
import * as m from "framer-motion/m";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { business, navigation } from "@/lib/business";
import { Emblem, Wordmark } from "@/components/ui/Brand";
import { Arrow } from "@/components/ui/Arrow";
import { useActiveSection } from "@/hooks/useActiveSection";
import { holdScroll, scrollToId } from "@/components/animations/SmoothScroll";

const ids = navigation.map((n) => n.href.slice(1));
const loadFeatures = () => import("framer-motion").then((mod) => mod.domAnimation);
const forge = [0.16, 1, 0.3, 1] as const;

export function Nav() {
  const active = useActiveSection(ids);
  const [solid, setSolid] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const still = useReducedMotion();

  useEffect(() => {
    let last = window.scrollY;
    const on = () => {
      const y = window.scrollY;
      setSolid(y > innerHeight * 0.5);
      if (Math.abs(y - last) > 6) {
        setHidden(y > last && y > innerHeight * 0.9);
        last = y;
      }
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    if (!open) return;
    holdScroll(true);
    // The rest of the page is out of reach while the menu covers it.
    const behind = document.querySelectorAll<HTMLElement>("main, [data-footer], .skip");
    behind.forEach((el) => (el.inert = true));
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
      if (e.key === "Tab" && panel.current) {
        const links = panel.current.querySelectorAll<HTMLElement>("a");
        const first = toggle.current!;
        const last = links[links.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    const wide = matchMedia("(min-width: 1024px)");
    const close = () => setOpen(false);
    window.addEventListener("keydown", key);
    wide.addEventListener("change", close);
    return () => {
      holdScroll(false);
      behind.forEach((el) => (el.inert = false));
      window.removeEventListener("keydown", key);
      wide.removeEventListener("change", close);
    };
  }, [open]);

  const go = (e: MouseEvent, href: string) => {
    e.preventDefault();
    setOpen(false);
    // Let the menu release its scroll lock first.
    setTimeout(() => scrollToId(href), 60);
  };

  return (
    <>
      <header
        onFocusCapture={() => setHidden(false)}
        className={`fixed inset-x-0 top-0 z-50 border-b pt-[env(safe-area-inset-top)] transition-[transform,background-color,border-color] duration-700 ease-forge ${hidden && !open ? "-translate-y-full" : ""} ${solid && !open ? "border-line bg-ink/95" : "border-transparent"}`}
      >
        <div className={`gutter flex items-center justify-between transition-[height] duration-700 ease-forge ${solid ? "h-[4.5rem]" : "h-20 lg:h-24"}`}>
          <a href="#home" onClick={(e) => go(e, "#home")} className="flex min-h-11 items-center gap-3" aria-label="RamGold Fitness, home">
            <Emblem className="w-11 lg:w-12" />
            <Wordmark className="w-28 lg:w-32" />
          </a>
          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex gap-[clamp(1.5rem,2.6vw,3rem)] text-[0.8125rem] font-semibold uppercase tracking-[0.05em]">
              {navigation.map((n) => (
                <li key={n.href}>
                  <a href={n.href} aria-current={active === n.href.slice(1) ? "location" : undefined} className="link transition-colors duration-500 aria-[current]:text-gold-hi">
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="hidden lg:block">
            <a href="#enquire" className={`btn btn-small ${solid ? "btn-gold" : "btn-line"}`}>Enquire now</a>
          </div>
          <button ref={toggle} type="button" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)} className="relative -mr-2 flex h-12 w-12 items-center justify-center lg:hidden">
            <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
            <i className={`absolute h-[2px] w-7 bg-bone transition-transform duration-500 ease-forge ${open ? "rotate-45" : "-translate-y-[5px]"}`} />
            <i className={`absolute h-[2px] w-7 bg-gold transition-transform duration-500 ease-forge ${open ? "-rotate-45" : "translate-y-[5px]"}`} />
          </button>
        </div>
      </header>

      <LazyMotion features={loadFeatures} strict>
      <AnimatePresence>
        {open && (
          <m.div
            ref={panel}
            id="menu"
            data-lenis-prevent
            className="gutter fixed inset-0 z-40 flex flex-col justify-between overflow-y-auto overscroll-contain bg-coal pb-[max(1.75rem,env(safe-area-inset-bottom))] pt-[calc(6rem+env(safe-area-inset-top))] lg:hidden"
            initial={still ? { opacity: 0 } : { clipPath: "inset(0% 0% 100% 0%)" }}
            animate={still ? { opacity: 1 } : { clipPath: "inset(0% 0% 0% 0%)" }}
            exit={still ? { opacity: 0 } : { clipPath: "inset(0% 0% 100% 0%)" }}
            transition={{ duration: 0.75, ease: forge }}
          >
            <nav aria-label="Mobile">
              <ul>
                {navigation.map((n, i) => (
                  <li key={n.href} className="overflow-hidden border-b border-line">
                    <m.a
                      href={n.href}
                      onClick={(e) => go(e, n.href)}
                      aria-current={active === n.href.slice(1) ? "location" : undefined}
                      className="display block py-[1.7svh] text-[min(13vw,8.2svh)] aria-[current]:text-gold"
                      initial={still ? false : { y: "100%" }}
                      animate={{ y: 0 }}
                      transition={{ duration: 0.9, ease: forge, delay: 0.12 + i * 0.05 }}
                    >
                      {n.label}
                    </m.a>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="mt-8 grid gap-4">
              <a href="#enquire" onClick={(e) => go(e, "#enquire")} className="btn btn-gold w-full">Enquire now <Arrow /></a>
              <div className="flex flex-wrap justify-between gap-x-6 text-[0.9375rem]">
                {business.phones.map((p) => <a key={p.tel} href={`tel:${p.tel}`} className="link">{p.label}</a>)}
                <a href={business.instagram.url} target="_blank" rel="noopener noreferrer" className="link text-gold-hi">Instagram</a>
              </div>
            </div>
          </m.div>
        )}
      </AnimatePresence>
      </LazyMotion>
    </>
  );
}
