"use client";
import { AnimatePresence, domAnimation, LazyMotion, useReducedMotion } from "framer-motion";
import * as m from "framer-motion/m";
import { useCallback, useRef, useState, type FormEvent } from "react";
import { business, interests, type Interest } from "@/lib/business";
import { compose, validate, whatsappUrl, type Errors } from "@/lib/enquiry";
import { Lines } from "@/components/animations/Lines";
import { Rise } from "@/components/animations/Rise";
import { Arrow } from "@/components/ui/Arrow";
import { Field } from "@/components/ui/Field";
import { useEnquiry, type Draft } from "./EnquiryProvider";

export function Enquiry() {
  const { draft, prefill } = useEnquiry();
  const [errors, setErrors] = useState<Errors>({});
  const [prepared, setPrepared] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const still = useReducedMotion();
  const live = business.whatsapp.confirmed;

  // The panel swaps its contents, so focus has to be carried across by hand.
  const editing = useRef(false);
  const focusResult = useCallback((el: HTMLElement | null) => el?.focus({ preventScroll: true }), []);
  const focusForm = useCallback((el: HTMLFormElement | null) => {
    form.current = el;
    if (el && editing.current) el.querySelector<HTMLElement>("#name")?.focus({ preventScroll: true });
    editing.current = false;
  }, []);

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => {
    prefill({ [k]: v });
    if (errors[k]) setErrors({ ...errors, [k]: validate({ ...draft, [k]: v })[k] });
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const found = validate(draft);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      form.current!.querySelector<HTMLElement>(`#${first}`)?.focus();
      return;
    }
    const text = compose(draft);
    if (live) window.open(whatsappUrl(text), "_blank", "noopener,noreferrer");
    setCopied(false);
    setPrepared(text);
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(prepared!);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };
  const attrs = (k: keyof Draft) => ({ id: k, name: k, className: "field", "aria-invalid": !!errors[k], "aria-describedby": `${k}-error` });
  const swap = { initial: still ? false : { opacity: 0, y: 24 }, animate: { opacity: 1, y: 0 }, exit: still ? undefined : { opacity: 0, y: -16 }, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] as const } } as const;

  return (
    <section className="relative overflow-hidden bg-ink py-[var(--section)]">
      <div className="gutter grid gap-14 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-6">
          <Lines className="display display-lg" shift={[-5, 0, 4, 0]} lines={["Your next", "chapter", <span key="s" className="metal">starts</span>, <span key="h" className="metal">here.</span>]} />
          <Rise className="mt-9">
            <p className="lede max-w-[29em]">
              Take the first step towards your fitness goals. Connect with RamGold Fitness to learn about membership availability and options.
            </p>
            <div className="mt-9">
              <p className="font-semibold">Prefer to talk?</p>
              {business.phones.map((p) => (
                <a key={p.tel} href={`tel:${p.tel}`} className="link mr-8 font-display text-[clamp(1.5rem,2.2vw,2.25rem)] leading-tight text-gold-hi">{p.label}</a>
              ))}
            </div>
          </Rise>
        </div>

        <div id="enquire" className="scroll-mt-28 border-t-2 border-gold bg-surface p-6 sm:p-10 lg:col-span-6 lg:col-start-7 xl:col-span-5 xl:col-start-8 lg:self-start">
          <LazyMotion features={domAnimation} strict>
          <AnimatePresence mode="wait" initial={false}>
            {prepared ? (
              <m.div key="done" {...swap}>
                <div role="status">
                  <h3 ref={focusResult} tabIndex={-1} className="display text-[2.5rem] outline-none">{live ? "Finish in WhatsApp" : "Your enquiry is ready"}</h3>
                  <p className="mt-3 text-[#d6d2c9]">
                    {live
                      ? "We opened WhatsApp with your message. It reaches RamGold once you press send there."
                      : "This is a demo, so nothing has been sent. Copy the message below, or call RamGold directly."}
                  </p>
                </div>
                <pre className="mt-6 whitespace-pre-wrap break-words border-l-2 border-gold pl-5 font-body text-[0.9375rem] leading-relaxed">{prepared}</pre>
                <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                  {live ? (
                    <a className="btn btn-gold max-sm:w-full" href={whatsappUrl(prepared)} target="_blank" rel="noopener noreferrer">Open WhatsApp <Arrow /></a>
                  ) : (
                    <a className="btn btn-gold max-sm:w-full" href={`tel:${business.phones[0].tel}`}>Call RamGold</a>
                  )}
                  <button type="button" className="link link-on cursor-pointer font-semibold" onClick={copy}>
                    <span aria-live="polite">{copied ? "Message copied" : "Copy message"}</span>
                  </button>
                  <button type="button" className="link cursor-pointer font-semibold" onClick={() => {
                    editing.current = true;
                    setPrepared(null);
                  }}>Edit details</button>
                </div>
              </m.div>
            ) : (
              <m.form key="form" ref={focusForm} noValidate onSubmit={submit} className="grid gap-3" {...swap}>
                <Field name="name" label="Full name" error={errors.name}>
                  <input {...attrs("name")} autoComplete="name" value={draft.name} onChange={(e) => set("name", e.target.value)} required />
                </Field>
                <Field name="phone" label="Phone number" error={errors.phone}>
                  <input {...attrs("phone")} type="tel" inputMode="tel" autoComplete="tel" placeholder="10-digit mobile" value={draft.phone} onChange={(e) => set("phone", e.target.value)} required />
                </Field>
                <Field name="interest" label="Membership interest" error={errors.interest}>
                  <select {...attrs("interest")} value={draft.interest} onChange={(e) => set("interest", e.target.value as Interest)} required>
                    <option value="" disabled>Choose one</option>
                    {interests.map((i) => <option key={i}>{i}</option>)}
                  </select>
                </Field>
                <Field name="message" label="Message" hint="Optional" error={errors.message}>
                  <textarea {...attrs("message")} rows={3} value={draft.message} onChange={(e) => set("message", e.target.value)} />
                </Field>
                <button type="submit" className="btn btn-gold mt-2 w-full whitespace-normal">Enquire about membership <Arrow /></button>
                <p className="small text-ash">
                  {live
                    ? "Opens WhatsApp with your details filled in. Nothing is stored on this website."
                    : "Demo form. It prepares your message but does not send it. Nothing is stored on this website."}
                </p>
              </m.form>
            )}
          </AnimatePresence>
          </LazyMotion>
        </div>
      </div>
    </section>
  );
}
