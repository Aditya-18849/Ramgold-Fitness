import { useId } from "react";

/** The RamGold monogram, redrawn as vector from the club's Instagram logo. */
export const EMBLEM_R = "M295 245H840L650 405H510L332 635 435 395Q452 350 490 347H650L678 328Q685 312 665 312H425Z";
export const EMBLEM_G = "M665 405H815L680 540 390 625 500 535 640 497 700 452H603Z";

function Gold({ id }: { id: string }) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#b98f3a" />
      <stop offset=".3" stopColor="#f1dca4" />
      <stop offset=".55" stopColor="#c9a34a" />
      <stop offset=".8" stopColor="#9a7430" />
      <stop offset="1" stopColor="#e3c477" />
    </linearGradient>
  );
}

export function Emblem({ className }: { className?: string }) {
  const id = useId();
  return (
    <svg viewBox="285 235 565 410" className={className} aria-hidden="true">
      <defs><Gold id={id} /></defs>
      <path data-emblem d={EMBLEM_R} fill={`url(#${id})`} />
      <path data-emblem d={EMBLEM_G} fill={`url(#${id})`} />
    </svg>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 706 96" className={className} aria-hidden="true" fill="none" strokeWidth="17" strokeLinejoin="miter">
      <g stroke="#f5f3ed">
        <path d="M8.500 92V12.500H76.500V56.500H26M50 56.500 82 92" />
        <path d="M104 92 147 13 190 92" strokeLinejoin="bevel" />
        <path d="M216.500 92V14L258 62 299.500 14V92" strokeLinejoin="bevel" />
      </g>
      <g stroke="#c9a34a">
        <path d="M420 12.500H352.500V83.500H416.500V51H382" />
        <path d="M448.500 12.500H514.500V83.500H448.500Z" />
        <path d="M546.500 4V83.500H606" />
        <path d="M630.500 12.500H680L696.500 28V68L680 83.500H630.500Z" />
      </g>
    </svg>
  );
}

/** Full circular lock-up, as used on the club's profile. */
export function Seal({ className }: { className?: string }) {
  return (
    <div className={`relative aspect-square ${className ?? ""}`}>
      <svg viewBox="0 0 400 400" className="absolute inset-0" aria-hidden="true">
        <circle cx="200" cy="200" r="198" fill="#080808" />
        <circle data-ring cx="200" cy="200" r="194" fill="none" stroke="#c9a34a" strokeWidth="5" pathLength={1} strokeDasharray="1" transform="rotate(-140 200 200)" />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <Emblem className="w-[56%]" />
        <div data-name className="mt-[6%] w-[62%]">
          <Wordmark className="w-full" />
          <span className="mt-[6%] flex items-center gap-[5%] text-[0.7rem] font-semibold leading-none tracking-[0.35em]">
            <i className="h-px flex-1 bg-gold" />
            <span className="-mr-[0.35em]">FITNESS</span>
            <i className="h-px flex-1 bg-gold" />
          </span>
        </div>
      </div>
    </div>
  );
}
