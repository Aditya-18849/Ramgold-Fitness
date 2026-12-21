export function Arrow({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 12" className={`arrow h-3 w-7 shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d="M0 6h26M21 1l5 5-5 5" />
    </svg>
  );
}
