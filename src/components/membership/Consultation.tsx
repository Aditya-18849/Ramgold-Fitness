"use client";
import { AnimatePresence, domAnimation, LazyMotion, useReducedMotion } from "framer-motion";
import * as m from "framer-motion/m";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { Lines } from "@/components/animations/Lines";
import { Rise } from "@/components/animations/Rise";
import { Arrow } from "@/components/ui/Arrow";
import { Field } from "@/components/ui/Field";
import { demoTaken, openDays, type Day } from "@/lib/booking";
import { business } from "@/lib/business";
import { normalisePhone } from "@/lib/enquiry";
import { goals } from "@/lib/offer";
import { useEnquiry } from "./EnquiryProvider";

type Key = "day" | "time" | "name" | "phone" | "email";
type Booking = { day: Day; time: string; name: string; phone: string; goal: string };

const chip = "flex h-full min-h-12 flex-col items-center justify-center border border-white/45 px-2 py-2 text-center font-semibold leading-tight transition-colors duration-300 peer-checked:border-gold peer-checked:bg-gold peer-checked:text-ink peer-disabled:border-white/15 peer-disabled:text-ash peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gold-hi";

/**
 * Demo booking. Days and times are worked out in the browser and nothing is
 * sent, which the page says. Replace `submit` when there is a calendar to call.
 */
export function Consultation() {
  const { draft, prefill, answers, answer } = useEnquiry();
  const [days, setDays] = useState<Day[]>([]);
  const [day, setDay] = useState<Day | null>(null);
  const [time, setTime] = useState("");
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<Partial<Record<Key, string>>>({});
  const [booked, setBooked] = useState<Booking | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const changing = useRef(false);
  const still = useReducedMotion();

  // Dates depend on today, so they are filled in after the static page loads.
  useEffect(() => {
    const id = requestAnimationFrame(() => setDays(openDays(8)));
    return () => cancelAnimationFrame(id);
  }, []);

  const focusResult = useCallback((el: HTMLElement | null) => el?.focus({ preventScroll: true }), []);
  const focusForm = useCallback((el: HTMLFormElement | null) => {
    if (!el) return;
    if (changing.current) el.querySelector<HTMLElement>("input:checked")?.focus({ preventScroll: true });
    changing.current = false;
  }, []);
  const clear = (...keys: Key[]) => setErrors((e) => ({ ...e, ...Object.fromEntries(keys.map((k) => [k, undefined])) }));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const found: Partial<Record<Key, string>> = {};
    if (!day) found.day = "Choose a day.";
    if (!time) found.time = day ? "Choose a time." : "Choose a day first, then a time.";
    if (draft.name.trim().length < 2) found.name = "Enter your full name.";
    if (!normalisePhone(draft.phone)) found.phone = "Enter a 10-digit Indian mobile number.";
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) found.email = "Check your email address.";
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      const target = first === "day" ? "[name=c-day]" : first === "time" ? "[name=c-time]:enabled" : `#c-${first}`;
      root.current!.querySelector<HTMLElement>(target)?.focus();
      return;
    }
    setBooked({ day: day!, time, name: draft.name.trim(), phone: `+91 ${normalisePhone(draft.phone)}`, goal: goals[answers.goal].label });
  };

  const attrs = (k: Key) => ({ id: `c-${k}`, name: `c-${k}`, className: "field", "aria-invalid": !!errors[k], "aria-describedby": `c-${k}-error` });
  const swap = { initial: still ? false : { opacity: 0, y: 24 }, animate: { opacity: 1, y: 0 }, exit: still ? undefined : { opacity: 0, y: -16 }, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] as const } } as const;
  const summary = booked && [
    ["When", `${booked.day.long}, ${booked.time}`],
    ["Where", business.address.lines.slice(0, 2).join(", ")],
    ["Name", booked.name],
    ["Phone", booked.phone],
    ["Goal", booked.goal],
  ];

  return (
    <section id="consultation" className="relative overflow-hidden border-t border-line bg-coal py-[var(--section)]">
      <div className="gutter grid gap-14 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-6">
          <Lines className="display display-lg" shift={[-5, 0, 4]} lines={["Talk", "it", <span key="t" className="metal">through.</span>]} />
          <Rise className="mt-9">
            <p className="lede max-w-[27em]">Book a free consultation with a RamGold trainer. Bring your goal and your questions, and leave knowing where to start.</p>
          </Rise>
        </div>

        <div ref={root} className="border-t-2 border-gold bg-surface p-6 sm:p-10 lg:col-span-6 lg:col-start-7 lg:self-start">
          <LazyMotion features={domAnimation} strict>
          <AnimatePresence mode="wait" initial={false}>
            {summary ? (
              <m.div key="done" {...swap}>
                <div role="status">
                  <h3 ref={focusResult} tabIndex={-1} className="display text-[2.5rem] outline-none">Your consultation</h3>
                  <p className="mt-3 text-[#d6d2c9]">This is a demo, so nothing has been booked or sent. On the live site, this is where your visit is confirmed.</p>
                </div>
                <dl className="mt-6 border-l-2 border-gold pl-5">
                  {summary.map(([k, v]) => (
                    <div key={k} className="grid grid-cols-[4.5rem_minmax(0,1fr)] gap-3 py-1">
                      <dt className="text-ash">{k}</dt>
                      <dd className="break-words font-semibold">{v}</dd>
                    </div>
                  ))}
                </dl>
                <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                  <a className="btn btn-gold max-sm:w-full" href={`tel:${business.phones[0].tel}`}>Call RamGold</a>
                  <button type="button" className="link link-on cursor-pointer font-semibold" onClick={() => {
                    changing.current = true;
                    setBooked(null);
                  }}>Change booking</button>
                </div>
              </m.div>
            ) : (
              <m.form key="form" ref={focusForm} noValidate onSubmit={submit} {...swap}>
                <fieldset aria-describedby="c-day-error">
                  <legend className="text-[0.9375rem] font-semibold">Pick a day</legend>
                  <div className="mt-3 grid min-h-[8.5rem] grid-cols-4 gap-2">
                    {days.map((d) => (
                      <label key={d.iso} className="cursor-pointer">
                        <input type="radio" name="c-day" className="peer sr-only" checked={day?.iso === d.iso} aria-label={d.long} onChange={() => {
                          setDay(d);
                          setTime("");
                          clear("day", "time");
                        }} />
                        <span className={chip}>
                          <span className="small font-normal">{d.weekday}</span>
                          <span>{d.date} {d.month}</span>
                        </span>
                      </label>
                    ))}
                  </div>
                  <p id="c-day-error" className="small min-h-[1.55em] pt-1.5 text-[#f0a18d]">{errors.day}</p>
                </fieldset>
                <fieldset className="mt-3" disabled={!day} aria-describedby="c-time-error">
                  <legend className="float-left flex w-full justify-between text-[0.9375rem] font-semibold">
                    Pick a time <span className="font-normal text-ash">Sample times</span>
                  </legend>
                  <div className="clear-both grid grid-cols-3 gap-2 pt-3">
                    {business.consultation.times.map((t, i) => {
                      const taken = !!day && demoTaken(day.iso, i);
                      return (
                        <label key={t} className={day && !taken ? "cursor-pointer" : ""}>
                          <input type="radio" name="c-time" className="peer sr-only" checked={time === t} disabled={taken} aria-label={taken ? `${t}, taken` : t} onChange={() => {
                            setTime(t);
                            clear("time");
                          }} />
                          <span className={`${chip} ${taken ? "line-through" : ""}`}>{t}</span>
                        </label>
                      );
                    })}
                  </div>
                  <p id="c-time-error" className="small min-h-[1.55em] pt-1.5 text-[#f0a18d]">{errors.time}</p>
                </fieldset>
                <div className="mt-4 grid gap-x-8 gap-y-3 sm:grid-cols-2">
                  <Field name="c-name" label="Full name" error={errors.name}>
                    <input {...attrs("name")} autoComplete="name" value={draft.name} onChange={(e) => {
                      prefill({ name: e.target.value });
                      clear("name");
                    }} required />
                  </Field>
                  <Field name="c-phone" label="Phone number" error={errors.phone}>
                    <input {...attrs("phone")} type="tel" inputMode="tel" autoComplete="tel" placeholder="10-digit mobile" value={draft.phone} onChange={(e) => {
                      prefill({ phone: e.target.value });
                      clear("phone");
                    }} required />
                  </Field>
                  <Field name="c-email" label="Email" hint="Optional" error={errors.email}>
                    <input {...attrs("email")} type="email" autoComplete="email" value={email} onChange={(e) => {
                      setEmail(e.target.value);
                      clear("email");
                    }} />
                  </Field>
                  <Field name="c-goal" label="My goal">
                    <select id="c-goal" className="field" value={answers.goal} onChange={(e) => answer({ goal: +e.target.value })}>
                      {goals.map((g, i) => <option key={g.label} value={i}>{g.label}</option>)}
                    </select>
                  </Field>
                </div>
                <button type="submit" className="btn btn-gold mt-3 w-full whitespace-normal">Book my free consultation <Arrow /></button>
                <p className="small mt-3 text-ash">Demo booking. Nothing is sent or stored.</p>
              </m.form>
            )}
          </AnimatePresence>
          </LazyMotion>
        </div>
      </div>
    </section>
  );
}
