import { business, navigation } from "@/lib/business";
import { Seal } from "@/components/ui/Brand";

export function Footer() {
  return (
    <footer data-footer className="border-t border-line bg-ink pb-[calc(7rem+env(safe-area-inset-bottom))] pt-14 lg:pb-12">
      <div className="gutter grid gap-12 sm:grid-cols-2 lg:grid-cols-[auto_1fr_1fr_1fr] lg:gap-16">
        <Seal className="w-40" />
        <address className="not-italic text-[0.9375rem] leading-[1.75] text-[#d6d2c9]">
          {business.address.lines.map((l) => <span key={l} className="block">{l}</span>)}
        </address>
        <ul className="text-[0.9375rem]">
          {business.phones.map((p) => <li key={p.tel}><a className="link" href={`tel:${p.tel}`}>{p.label}</a></li>)}
          <li><a className="link text-gold-hi" href={business.instagram.url} target="_blank" rel="noopener noreferrer">{business.instagram.handle}</a></li>
        </ul>
        <nav aria-label="Footer">
          <ul className="grid grid-cols-2 gap-x-6 text-[0.9375rem]">
            {navigation.map((n) => <li key={n.href}><a className="link" href={n.href}>{n.label}</a></li>)}
            <li><a className="link" href="#enquire">Enquire</a></li>
          </ul>
        </nav>
      </div>
      <div className="gutter mt-14 flex flex-col gap-2 text-sm sm:flex-row sm:justify-between">
        <p className="font-bold uppercase tracking-[0.06em]">{business.name}</p>
        <p className="uppercase tracking-[0.06em] text-ash">{business.tagline.join(" • ")}</p>
      </div>
    </footer>
  );
}
