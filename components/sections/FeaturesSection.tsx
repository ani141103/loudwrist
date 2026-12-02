import { FEATURE_CARDS } from "@/lib/config";
import { AnimatedHeadline } from "@/components/ui/AnimatedHeadline";
import { RevealOnView } from "@/components/ui/RevealOnView";
import { SectionBackdrop } from "@/components/ui/SectionBackdrop";
import { SectionMarquee } from "@/components/ui/SectionMarquee";

export function FeaturesSection() {
  return (
    <section
      id="features"
      aria-label="Features"
      className="relative h-svh w-full overflow-hidden"
    >
      <SectionBackdrop sectionId="features" />

      <div className="relative z-20 flex h-full w-full flex-col justify-center gap-2 [@media(max-width:1023px)_and_(min-height:760px)]:gap-3 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] pt-[max(0.5rem,env(safe-area-inset-top))] pb-[max(2.25rem,calc(env(safe-area-inset-bottom)+1.75rem))] sm:px-6 lg:flex-row lg:items-center lg:gap-8 lg:px-12 lg:pt-6 lg:pb-12">
        {/* Open watch parking slot: top band on mobile, right column on desktop */}
        <div
          data-features-stage
          aria-hidden="true"
          className="order-1 h-[26svh] [@media(max-width:1023px)_and_(min-height:760px)]:h-[31svh] w-full shrink-0 lg:order-2 lg:h-[78%] lg:w-[34%]"
        />

        {/* Headline + 6-card feature grid */}
        <div
          data-story-copy
          className="order-2 flex flex-col justify-center lg:order-1 lg:min-h-0 lg:flex-1 lg:w-[64%]"
        >
          <div className="mb-1.5 [@media(max-width:1023px)_and_(min-height:760px)]:mb-3 sm:mb-3">
            <span className="inline-block border-2 border-ink bg-exploded px-2 py-0.5 font-display text-[11px] font-black tracking-widest text-ink uppercase sm:text-xs">
              THE HARDWARE // SYSTEM
            </span>
            <AnimatedHeadline
              text="BUILT LOUD. DOWN TO THE PARTS."
              as="h2"
              className="mt-1 font-display text-[26px] leading-[0.88] font-black tracking-tight text-ink uppercase [@media(max-width:1023px)_and_(min-height:760px)]:text-[32px] sm:text-5xl lg:text-5xl xl:text-6xl"
            />
          </div>

          <div className="grid grid-cols-2 gap-1.5 [@media(max-width:1023px)_and_(min-height:760px)]:gap-2.5 sm:gap-3">
            {FEATURE_CARDS.map((card, index) => (
              <RevealOnView key={card.id} delayMs={index * 45}>
                <article className="relative flex h-full flex-col justify-between border-[3px] border-ink bg-paper p-2 [@media(max-width:1023px)_and_(min-height:760px)]:p-3.5 shadow-[4px_4px_0_var(--ink)] transition-[transform,box-shadow] duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_var(--ink)] motion-reduce:transition-none motion-reduce:hover:translate-x-0 motion-reduce:hover:translate-y-0 sm:border-4 sm:p-3.5">
                  <div className="flex items-start justify-between gap-1.5">
                    <h3 className="font-display text-sm leading-none font-black tracking-wide text-ink uppercase [@media(max-width:1023px)_and_(min-height:760px)]:text-base sm:text-xl lg:text-2xl">
                      {card.title}
                    </h3>
                    {card.badge && card.badgeBg ? (
                      <span
                        className={`inline-block shrink-0 border-2 border-ink px-1.5 py-0.5 font-display text-[9px] leading-none font-black tracking-wider text-ink uppercase shadow-[2px_2px_0_var(--ink)] sm:text-[11px] ${card.badgeBg} ${card.tiltClass}`}
                      >
                        {card.badge}
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1 text-[11px] leading-[1.2] font-bold text-ink [@media(max-width:1023px)_and_(min-height:760px)]:mt-1.5 [@media(max-width:1023px)_and_(min-height:760px)]:text-xs [@media(max-width:1023px)_and_(min-height:760px)]:leading-snug sm:mt-2 sm:text-sm sm:leading-snug">
                    {card.body}
                  </p>
                </article>
              </RevealOnView>
            ))}
          </div>
        </div>
      </div>

      <SectionMarquee edge="bottom" variant="dark" />
    </section>
  );
}
