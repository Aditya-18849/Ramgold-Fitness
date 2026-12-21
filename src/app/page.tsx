import { Suspense } from "react";
import { Cursor } from "@/components/animations/Cursor";
import { SmoothScroll } from "@/components/animations/SmoothScroll";
import { Finale } from "@/components/sections/Finale";
import { Footer } from "@/components/footer/Footer";
import { Facility } from "@/components/gallery/Facility";
import { Hero } from "@/components/hero/Hero";
import { Intro } from "@/components/hero/Intro";
import { LoadTheBar } from "@/components/hero/LoadTheBar";
import { Consultation } from "@/components/membership/Consultation";
import { Enquiry } from "@/components/membership/Enquiry";
import { EnquiryProvider } from "@/components/membership/EnquiryProvider";
import { Programs } from "@/components/membership/Programs";
import { StartingPoint } from "@/components/membership/StartingPoint";
import { MobileBar } from "@/components/navigation/MobileBar";
import { Nav } from "@/components/navigation/Nav";
import { Location } from "@/components/sections/Location";
import { Philosophy } from "@/components/sections/Philosophy";
import { Statement } from "@/components/sections/Statement";

export default function Page() {
  return (
    <EnquiryProvider>
      <a href="#content" className="skip">Skip to content</a>
      <SmoothScroll />
      <Intro />
      <Nav />
      <main id="content">
        {/* The hero stays put while the statement slides over it. */}
        <div className="relative">
          <Hero />
          <Suspense><Statement /></Suspense>
        </div>
        {/* Each boundary hydrates in its own task, which keeps phones responsive. */}
        <Suspense><LoadTheBar /></Suspense>
        <Suspense><Philosophy /></Suspense>
        <Suspense><Facility /></Suspense>
        <Suspense><StartingPoint /></Suspense>
        <Suspense><Programs /></Suspense>
        <Suspense><Enquiry /></Suspense>
        <Suspense><Consultation /></Suspense>
        <Suspense><Location /></Suspense>
        <Suspense><Finale /></Suspense>
      </main>
      <Footer />
      <MobileBar />
      <Cursor />
    </EnquiryProvider>
  );
}
