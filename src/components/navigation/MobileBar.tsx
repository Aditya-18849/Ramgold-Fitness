"use client";
import { useEffect, useState } from "react";
import { business } from "@/lib/business";

/** Call and enquire within thumb reach, out of the way of the hero and the form. */
export function MobileBar() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const on = () => {
      const overForm = ["enquire", "consultation"].some((id) => {
        const form = document.getElementById(id)?.getBoundingClientRect();
        return !!form && form.top < innerHeight * 0.8 && form.bottom > innerHeight * 0.3;
      });
      setShow(window.scrollY > innerHeight * 0.9 && !overForm);
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <div inert={!show} className={`fixed inset-x-0 bottom-0 z-30 grid grid-cols-[auto_1fr] border-t border-line bg-ink pb-[env(safe-area-inset-bottom)] transition-transform duration-500 ease-forge lg:hidden ${show ? "" : "translate-y-full"}`}>
      <a href={`tel:${business.phones[0].tel}`} className="flex min-h-14 items-center px-8 font-bold">Call</a>
      <a href="#enquire" className="flex min-h-14 items-center justify-center bg-gold font-bold text-ink">Enquire about membership</a>
    </div>
  );
}
