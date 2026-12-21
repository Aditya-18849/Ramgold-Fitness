# RamGold Fitness

Demo website for RamGold Fitness, Balasore. Next.js, React, TypeScript, Tailwind CSS, GSAP, Framer Motion, Lenis and three.js.

```
npm install
npm run dev        # http://localhost:3000
npm run build && npm run start
```

## Before going live

All client details live in `src/lib/business.ts`.

| To confirm with the owner | Setting |
|---|---|
| Which number receives WhatsApp enquiries | `whatsapp.number`, then `whatsapp.confirmed: true` |
| Google Maps listing | `maps.directionsUrl`, `maps.embedUrl` |
| Opening date and status | `opening` |
| Plans, prices and what each includes | `plans` and `planNote` in `src/lib/offer.ts` |
| Consultation days and times | `consultation` |
| Club photography has replaced the stock images | `imageryNote: null` |
| Site may appear in search results | `indexable: true` |

Set `NEXT_PUBLIC_SITE_URL` to the live address before building (see `.env.example`).

## What the demo does not do

The goal quiz, BMI reading, plans and booking all run in the browser. Nothing is sent or stored, and the page says so. A live version needs a database, a real calendar, email confirmations and a staff page. Booking connects at `submit` in `src/components/membership/Consultation.tsx`.

## Photography

Every image is a temporary stock photograph, listed with its licence in `ASSETS.md`. Overwrite the files in `public/images`, then update sizes and alt text in `src/lib/media.ts`.

## Logo

The monogram in `src/components/ui/Brand.tsx` is a vector redraw of the logo on the club's Instagram profile. Replace it with the original artwork when the owner supplies it.
