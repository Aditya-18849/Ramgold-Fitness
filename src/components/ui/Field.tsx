import type { ReactNode } from "react";

export function Field({ name, label, hint, error, children }: { name: string; label: string; hint?: string; error?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={name} className="flex justify-between text-[0.9375rem] font-semibold">
        {label}
        {hint && <span className="font-normal text-ash">{hint}</span>}
      </label>
      {children}
      <p id={`${name}-error`} className="small min-h-[1.55em] pt-1.5 text-[#f0a18d]">{error}</p>
    </div>
  );
}
