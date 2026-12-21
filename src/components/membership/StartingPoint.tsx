"use client";
import { useId, useState, type CSSProperties } from "react";
import { bmiReading, describe, goals, match, stages, styles, weeks } from "@/lib/offer";
import { Lines } from "@/components/animations/Lines";
import { Arrow } from "@/components/ui/Arrow";
import { useEnquiry } from "./EnquiryProvider";

const LOW = 14;
const HIGH = 40;
const angle = (bmi: number) => -90 + ((Math.min(HIGH, Math.max(LOW, bmi)) - LOW) / (HIGH - LOW)) * 180;
const at = (deg: number, r: number) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [(200 + r * Math.cos(a)).toFixed(2), (200 + r * Math.sin(a)).toFixed(2)];
};
const arc = (from: number, to: number, r: number) => `M${at(angle(from), r)} A${r} ${r} 0 0 1 ${at(angle(to), r)}`;

function Slider({ label, unit, min, max, value, onChange }: { label: string; unit: string; min: number; max: number; value: number; onChange: (v: number) => void }) {
  const id = useId();
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <label htmlFor={id} className="font-semibold">{label}</label>
        <output htmlFor={id} className="font-display text-[1.75rem] leading-none tabular-nums">{value} {unit}</output>
      </div>
      <input
        id={id} type="range" className="range mt-1" min={min} max={max} value={value}
        aria-valuetext={`${value} ${unit}`} style={{ "--v": `${((value - min) / (max - min)) * 100}%` } as CSSProperties}
        onChange={(e) => onChange(+e.target.value)}
      />
    </div>
  );
}

function Choices({ legend, name, options, value, onChange }: { legend: string; name: string; options: { label: string }[]; value: number; onChange: (i: number) => void }) {
  return (
    <fieldset className="mt-9">
      <legend className="font-semibold">{legend}</legend>
      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        {options.map((o, i) => (
          <label key={o.label} className="cursor-pointer">
            <input type="radio" name={name} className="peer sr-only" checked={value === i} onChange={() => onChange(i)} />
            <span className="flex min-h-12 items-center justify-center border border-ink/60 px-4 text-center font-semibold transition-colors duration-300 peer-checked:border-ink peer-checked:bg-ink peer-checked:text-bone peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 [@media(hover:hover)]:hover:border-ink">
              {o.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Goal quiz with a live suggestion, and a BMI reading with plain guidance. */
export function StartingPoint() {
  const { prefill, answers, answer } = useEnquiry();
  const [height, setHeight] = useState(170);
  const [weight, setWeight] = useState(70);
  const bmi = weight / (height / 100) ** 2;
  const reading = bmiReading(bmi);
  const result = match(answers);
  const goal = answers.goal;

  const carry = () =>
    prefill({ interest: goals[goal].interest, message: `${describe(answers)} The website suggested ${result.main.name.toLowerCase()} and the ${result.plan.name} plan. Please share membership details.` });

  return (
    <section className="on-bone bg-bone py-[clamp(5rem,9.5vw,9.5rem)] text-ink">
      <div className="gutter grid gap-14 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-7">
          <Lines className="display display-md" lines={["Where are you", "starting from?"]} />

          <fieldset className="mt-10 lg:mt-14">
            <legend className="font-semibold">I want to</legend>
            <div className="mt-2">
              {goals.map((g, i) => (
                <label key={g.label} className="group relative block cursor-pointer border-b border-ink/50">
                  <input type="radio" name="goal" className="peer sr-only" checked={goal === i} onChange={() => answer({ goal: i })} />
                  <span className="absolute inset-0 origin-left scale-x-0 bg-ink outline-ink transition-transform duration-700 ease-forge peer-checked:scale-x-100 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4" />
                  <span className="display relative block py-3 text-[clamp(2.6rem,6.2vw,7rem)] transition-[color,transform] duration-700 ease-forge peer-checked:translate-x-4 peer-checked:text-gold-hi lg:peer-checked:translate-x-7 [@media(hover:hover)]:group-hover:translate-x-4">
                    {g.label}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <Choices legend="Right now, I am" name="stage" options={stages} value={answers.stage} onChange={(i) => answer({ stage: i })} />
          <Choices legend="I like to train" name="style" options={styles} value={answers.style} onChange={(i) => answer({ style: i })} />
          <Choices legend="Most weeks, I have" name="week" options={weeks} value={answers.week} onChange={(i) => answer({ week: i })} />

          <div className="mt-12 border-t-2 border-ink pt-6">
            <div aria-live="polite">
              <p className="font-semibold">We suggest</p>
              <p data-suggestion className="display mt-2 text-[clamp(2rem,3.6vw,3.75rem)]">{result.main.name}</p>
              <p className="mt-3 max-w-[34em]">
                {result.extra && <>Pair it with {result.extra.name.toLowerCase()}. </>}
                Go for the <strong>{result.plan.name}</strong> plan. {result.why}
              </p>
            </div>
            <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-3">
              <a href="#enquire" onClick={carry} className="btn btn-ink max-sm:w-full">Start my enquiry <Arrow /></a>
              <a href="#consultation" className="link link-on font-semibold">Book a free consultation</a>
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 lg:col-start-9 lg:self-start lg:[@media(min-height:880px)]:sticky lg:[@media(min-height:880px)]:top-24">
          <h3 className="text-xl font-bold">Your BMI, if it helps</h3>
          <div className="relative mt-5">
            <svg viewBox="0 0 400 214" className="block w-full" aria-hidden="true">
              <path d={arc(LOW, HIGH, 184)} fill="none" stroke="rgba(8,8,8,.18)" strokeWidth="2" />
              <path d={arc(18.5, 25, 184)} fill="none" stroke="#a27c2b" strokeWidth="14" />
              {Array.from({ length: HIGH - LOW + 1 }, (_, i) => {
                const deg = angle(LOW + i);
                const [x1, y1] = at(deg, 168);
                const [x2, y2] = at(deg, (LOW + i) % 5 ? 160 : 150);
                return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#080808" strokeWidth={(LOW + i) % 5 ? 1 : 2.5} />;
              })}
              <g style={{ transform: `rotate(${angle(bmi)}deg)`, transformOrigin: "200px 200px", transition: "transform .5s cubic-bezier(.16,1,.3,1)" }}>
                <path d="M197 128 200 34l3 94z" fill="#080808" />
              </g>
            </svg>
            <output className="display absolute inset-x-0 bottom-0 text-center text-[clamp(3.6rem,6vw,5.5rem)] tabular-nums" aria-label={`BMI ${bmi.toFixed(1)}`}>
              {bmi.toFixed(1)}
            </output>
          </div>
          <div className="mt-7 grid gap-4">
            <Slider label="Height" unit="cm" min={140} max={210} value={height} onChange={setHeight} />
            <Slider label="Weight" unit="kg" min={40} max={160} value={weight} onChange={setWeight} />
          </div>
          <div className="mt-5 border-t border-ink/50 pt-5 lg:min-h-[11rem]" aria-live="polite">
            <p data-bmi className="text-xl font-bold">{reading.name}</p>
            <p className="mt-1.5 leading-normal">{reading.text}</p>
            <a href="#membership" className="link link-on mt-1 font-semibold">See {reading.program.name.toLowerCase()}</a>
          </div>
          <p className="small mt-4 text-ink/75">
            The gold band marks the WHO adult reference range, 18.5 to 24.9. BMI does not account for muscle and is not a diagnosis. This stays on your device and is not added to your enquiry.
          </p>
        </div>
      </div>
    </section>
  );
}
