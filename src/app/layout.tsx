import type { Metadata, Viewport } from "next";
import { Anton, Cormorant_Garamond, Manrope } from "next/font/google";
import { business, siteUrl } from "@/lib/business";
import "@/styles/globals.css";

const anton = Anton({ weight: "400", subsets: ["latin"], variable: "--font-anton", display: "swap" });
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap" });
const cormorant = Cormorant_Garamond({ weight: "500", style: "italic", subsets: ["latin"], variable: "--font-cormorant", display: "swap", preload: false });

const title = "RamGold Fitness | Premium Fitness Club in Balasore, Odisha";
const description =
  "RamGold Fitness is a premium fitness club on Old Stadium Road, Balasore. Built for strength, driven by transformation. Enquire about membership.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  alternates: { canonical: "/" },
  robots: { index: business.indexable, follow: business.indexable },
  openGraph: { type: "website", locale: "en_IN", siteName: business.name, url: "/", title, description },
  twitter: { card: "summary_large_image", title, description },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = { viewportFit: "cover", themeColor: "#080808", colorScheme: "dark" };

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ExerciseGym",
  name: business.name,
  url: siteUrl,
  telephone: business.phones.map((p) => p.tel),
  sameAs: [business.instagram.url],
  address: {
    "@type": "PostalAddress",
    streetAddress: business.address.street,
    addressLocality: business.address.city,
    addressRegion: business.address.region,
    postalCode: business.address.postalCode,
    addressCountry: business.address.country,
  },
};

/** Runs before paint, so the intro never flashes for visitors who have already seen it. */
const boot = `(function(d){d.classList.add('js');try{if(sessionStorage.getItem('rg-intro')||matchMedia('(prefers-reduced-motion: reduce)').matches||location.hash)d.classList.add('intro-seen')}catch(e){d.classList.add('intro-seen')}})(document.documentElement)`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${anton.variable} ${manrope.variable} ${cormorant.variable}`} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        {children}
      </body>
    </html>
  );
}
