import { AnimatedHeadline } from "@/components/ui/AnimatedHeadline";
import { SectionBackdrop } from "@/components/ui/SectionBackdrop";

export function FooterSection() {
  return (
    <footer
      id="footer"
      aria-label="Footer"
      className="relative h-svh w-full overflow-hidden"
    >
      <SectionBackdrop sectionId="footer" />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
      >
        {/* Bright backdrop shape directly behind the small Footer watch pose, clear of blobs */}
        <div
          data-footer-stage
          className="absolute top-[10svh] left-1/2 h-[34svh] w-[76%] max-w-[310px] -translate-x-1/2 border-4 border-paper bg-story-1 lg:top-1/2 lg:left-8 lg:h-[62%] lg:w-[35%] lg:max-w-none lg:-translate-x-0 lg:-translate-y-1/2"
        />
      </div>

      <div className="relative z-20 flex h-full w-full flex-col justify-start pt-[44svh] [@media(max-width:1023px)_and_(min-height:760px)]:pt-[45svh] pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-8 lg:justify-center lg:px-14 lg:py-12">
        <div
          data-story-copy
          className="w-full [@media(max-width:1023px)_and_(min-height:760px)]:space-y-4 lg:ml-auto lg:w-[56%] lg:max-w-[660px] lg:space-y-0"
        >
          <span className="inline-block border-2 border-paper bg-hero px-2.5 py-0.5 font-display text-xs font-black tracking-widest text-ink uppercase sm:text-sm">
            LW-01 // STREET EDITION
          </span>
          <AnimatedHeadline
            text="LOUDWRIST"
            as="h2"
            className="mt-2 font-display text-5xl leading-[0.88] font-black tracking-tight text-paper uppercase sm:mt-3 sm:text-7xl lg:text-8xl"
          />
          <p className="mt-2 max-w-md text-sm leading-snug font-bold text-paper sm:mt-3 sm:text-lg">
            Fictional streetwear timepiece. Built to show up, not blend in.
          </p>

          <nav
            aria-label="Footer navigation"
            className="mt-4 flex flex-wrap gap-2.5 sm:mt-6 sm:gap-3"
          >
            <a
              href="#hero"
              className="border-[3px] border-paper bg-footer px-3.5 py-1.5 font-display text-base font-black tracking-wide text-paper uppercase hover:bg-story-1 hover:text-ink focus-visible:outline-4 focus-visible:outline-story-1 focus-visible:outline-offset-2 sm:px-4 sm:py-2 sm:text-lg"
            >
              Top
            </a>
            <a
              href="#story-1"
              className="border-[3px] border-paper bg-footer px-3.5 py-1.5 font-display text-base font-black tracking-wide text-paper uppercase hover:bg-story-1 hover:text-ink focus-visible:outline-4 focus-visible:outline-story-1 focus-visible:outline-offset-2 sm:px-4 sm:py-2 sm:text-lg"
            >
              Story
            </a>
            <a
              href="#features"
              className="border-[3px] border-paper bg-footer px-3.5 py-1.5 font-display text-base font-black tracking-wide text-paper uppercase hover:bg-story-1 hover:text-ink focus-visible:outline-4 focus-visible:outline-story-1 focus-visible:outline-offset-2 sm:px-4 sm:py-2 sm:text-lg"
            >
              Features
            </a>
            <a
              href="#exploded"
              className="border-[3px] border-paper bg-footer px-3.5 py-1.5 font-display text-base font-black tracking-wide text-paper uppercase hover:bg-story-1 hover:text-ink focus-visible:outline-4 focus-visible:outline-story-1 focus-visible:outline-offset-2 sm:px-4 sm:py-2 sm:text-lg"
            >
              Build
            </a>
            <a
              href="#configurator"
              className="border-[3px] border-paper bg-story-1 px-3.5 py-1.5 font-display text-base font-black tracking-wide text-ink uppercase hover:bg-hero focus-visible:outline-4 focus-visible:outline-paper focus-visible:outline-offset-2 sm:px-4 sm:py-2 sm:text-lg"
            >
              Configurator
            </a>
            <a
              href="#specs"
              className="border-[3px] border-paper bg-footer px-3.5 py-1.5 font-display text-base font-black tracking-wide text-paper uppercase hover:bg-story-1 hover:text-ink focus-visible:outline-4 focus-visible:outline-story-1 focus-visible:outline-offset-2 sm:px-4 sm:py-2 sm:text-lg"
            >
              Specs
            </a>
          </nav>
        </div>
      </div>
    </footer>
  );
}
