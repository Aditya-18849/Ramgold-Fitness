import { Lines } from "@/components/animations/Lines";
import { Rise } from "@/components/animations/Rise";
import { Unveil } from "@/components/animations/Unveil";
import { Arrow } from "@/components/ui/Arrow";
import { media } from "@/lib/media";

export function Statement() {
  return (
    <section id="about" className="relative z-10 overflow-hidden border-t border-line bg-ink pb-[clamp(5rem,8vw,8rem)] pt-[clamp(5rem,10vw,10rem)]">
      <div className="grid lg:grid-cols-12">
        <Unveil
          photo={media.statement}
          from="left"
          sizes="(max-width: 1023px) 92vw, 58vw"
          className="mr-[var(--gutter)] aspect-[5/4] lg:col-span-7 lg:col-start-1 lg:row-start-1 lg:mr-0 lg:aspect-auto lg:h-[min(92svh,60rem)]"
          imgClassName="object-[20%_50%]"
        />
        <div className="gutter relative z-10 -mt-[0.6em] text-[17vw] sm:text-[8.6vw] lg:col-span-9 lg:col-start-4 lg:row-start-1 lg:mt-0 lg:self-end lg:pb-10 lg:pl-0">
          <Lines
            as="h2"
            className="display display-lg lg:text-right lg:!text-[clamp(4.5rem,10.4vw,12.5rem)]"
            shift={[-6, -3, 3, 6]}
            lines={["More than", "a gym.", <span key="a" className="metal">A standard</span>, <span key="b" className="metal">of its own.</span>]}
          />
        </div>
      </div>
      <Rise className="gutter mt-10 grid gap-8 lg:mt-12 lg:grid-cols-12">
        <div className="lg:col-span-5 lg:col-start-8">
          <p className="lede">
            At RamGold Fitness, strength and transformation define the ambition. Discover a premium fitness environment designed around the pursuit of better performance and personal progress.
          </p>
          <a href="#experience" className="link link-on mt-6 !inline-flex items-center gap-4 font-semibold">See the environment <Arrow /></a>
        </div>
      </Rise>
    </section>
  );
}
