"use client";
import { Lines } from "@/components/animations/Lines";
import { Rise } from "@/components/animations/Rise";
import { Arrow } from "@/components/ui/Arrow";
import { planNote, plans, programs } from "@/lib/offer";
import { useEnquiry } from "./EnquiryProvider";

/** What you can train, then how long for. The quiz marks its picks in both lists. */
export function Programs() {
  const { prefill, suggestion } = useEnquiry();
  return (
    <section id="membership" className="relative border-b border-line bg-coal py-[var(--section)]">
      <div className="gutter">
        <Lines className="display display-lg" shift={[-4, 3]} lines={["Pick your", <span key="w" className="metal">work.</span>]} />
        <ul className="mt-12 border-t border-line lg:mt-16">
          {programs.map((p) => {
            const picked = suggestion?.main.id === p.id || suggestion?.extra?.id === p.id;
            return (
              <li key={p.id} data-program={p.id} className="border-b border-line py-7 lg:py-9">
                <Rise className="grid gap-x-8 gap-y-4 lg:grid-cols-12 lg:items-center">
                  <div className="lg:col-span-5">
                    <h3 className={`display text-[clamp(2.1rem,3.6vw,3.9rem)] ${picked ? "text-gold-hi" : ""}`}>{p.name}</h3>
                    {picked && <p className="small mt-2 font-semibold text-gold-hi">Suggested for you</p>}
                  </div>
                  <div className="lg:col-span-5">
                    <p className="text-[#d6d2c9]">{p.text}</p>
                    <ul className="small mt-2 text-ash">{p.points.map((x) => <li key={x}>{x}</li>)}</ul>
                  </div>
                  <div className="lg:col-span-2 lg:text-right">
                    <a href="#enquire" onClick={() => prefill({ interest: p.interest, message: `I would like to know more about ${p.name.toLowerCase()}.` })} className="link link-on font-semibold" aria-label={`Enquire now about ${p.name.toLowerCase()}`}>Enquire now</a>
                  </div>
                </Rise>
              </li>
            );
          })}
        </ul>

        <div className="mt-[clamp(4.5rem,9vw,8rem)]">
          <Lines className="display display-md" lines={["Then pick", "your time."]} />
          {planNote && <p className="small mt-6 border-l-2 border-gold pl-4 text-ash">{planNote}</p>}
          <Rise className="mt-10 grid gap-x-8 gap-y-14 sm:grid-cols-2 xl:grid-cols-4">
            {plans.map((p) => {
              const picked = suggestion?.plan.months === p.months;
              return (
                <article key={p.months} data-plan={p.months} className={`flex flex-col border-t-2 pt-6 ${picked ? "border-gold-hi" : "border-white/25"}`}>
                  <h3 className={`display text-[clamp(2.4rem,3.4vw,3.5rem)] ${picked ? "text-gold-hi" : ""}`}>{p.name}</h3>
                  <p className="aside mt-1 text-gold-hi">{p.suits}</p>
                  <p className="mt-5 text-xl font-bold">{p.price ?? "Price on request"}</p>
                  <ul className="mb-7 mt-4 text-[0.9375rem] text-[#d6d2c9]">
                    {p.includes.map((x) => <li key={x} className="border-b border-white/10 py-2">{x}</li>)}
                  </ul>
                  <div className="mt-auto">
                    {picked && <p className="small mb-3 font-semibold text-gold-hi">Suggested for you</p>}
                    <a href="#enquire" onClick={() => prefill({ interest: "Joining a plan", message: `I would like to join on the ${p.name} plan. Please share the price and next steps.` })} className={`btn w-full ${picked ? "btn-gold" : "btn-line"}`} aria-label={`Join membership, ${p.name}`}>Join membership <Arrow /></a>
                  </div>
                </article>
              );
            })}
          </Rise>
        </div>
      </div>
    </section>
  );
}
