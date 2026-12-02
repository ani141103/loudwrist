"use client";

import { SectionMarquee } from "@/components/ui/SectionMarquee";

export function HeroSection() {
  const handleScrollToConfigurator = () => {
    const target = document.getElementById("configurator");
    if (!target) return;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    target.scrollIntoView({
      behavior: reducedMotion ? "auto" : "smooth",
      block: "start",
    });
  };

  return (
    <section
      id="hero"
      aria-label="Hero"
      className="relative h-svh w-full overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 border-b-4 border-ink bg-hero"
      />
      <div className="relative z-20 flex h-full w-full flex-col justify-end px-4 pt-6 pb-10 sm:px-8 sm:pb-12 lg:justify-center lg:px-14">
        <div
          data-story-copy
          className="w-full lg:w-[48%] lg:max-w-[560px]"
        >
          <span className="inline-block border-[3px] border-ink bg-story-1 px-2.5 py-0.5 font-display text-xs font-black tracking-widest text-ink uppercase shadow-[3px_3px_0_var(--ink)] sm:text-sm">
            LW-01 // DROP 01
          </span>
          <h1 className="mt-2 whitespace-nowrap font-display text-[52px] leading-[0.88] font-black tracking-tight text-ink uppercase sm:mt-3 sm:text-7xl lg:text-8xl xl:text-9xl">
            LOUDWRIST
          </h1>
          <p className="mt-2 max-w-md text-sm leading-snug font-bold text-ink sm:mt-4 sm:text-lg">
            Built loud for the block. Zero apologies.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2.5 sm:mt-6 sm:gap-3">
            <button
              type="button"
              onClick={handleScrollToConfigurator}
              className="cursor-pointer border-4 border-ink bg-paper px-5 py-2.5 font-display text-lg leading-none font-black tracking-wider text-ink uppercase shadow-[4px_4px_0_var(--ink)] transition-transform hover:bg-story-1 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none focus-visible:outline-4 focus-visible:outline-ink focus-visible:outline-offset-2 sm:px-7 sm:py-3.5 sm:text-2xl"
            >
              Build Yours
            </button>
            <nav
              aria-label="Quick section links"
              className="flex flex-wrap gap-1.5 sm:gap-2"
            >
              <a
                href="#story-1"
                className="border-2 border-ink bg-paper px-2.5 py-1 font-display text-xs font-black tracking-wide text-ink uppercase shadow-[2px_2px_0_var(--ink)] hover:bg-story-1 focus-visible:outline-4 focus-visible:outline-ink focus-visible:outline-offset-2 sm:text-sm"
              >
                Story
              </a>
              <a
                href="#features"
                className="border-2 border-ink bg-paper px-2.5 py-1 font-display text-xs font-black tracking-wide text-ink uppercase shadow-[2px_2px_0_var(--ink)] hover:bg-story-1 focus-visible:outline-4 focus-visible:outline-ink focus-visible:outline-offset-2 sm:text-sm"
              >
                Features
              </a>
              <a
                href="#exploded"
                className="border-2 border-ink bg-paper px-2.5 py-1 font-display text-xs font-black tracking-wide text-ink uppercase shadow-[2px_2px_0_var(--ink)] hover:bg-story-1 focus-visible:outline-4 focus-visible:outline-ink focus-visible:outline-offset-2 sm:text-sm"
              >
                Build
              </a>
              <a
                href="#specs"
                className="border-2 border-ink bg-paper px-2.5 py-1 font-display text-xs font-black tracking-wide text-ink uppercase shadow-[2px_2px_0_var(--ink)] hover:bg-story-1 focus-visible:outline-4 focus-visible:outline-ink focus-visible:outline-offset-2 sm:text-sm"
              >
                Specs
              </a>
            </nav>
          </div>
        </div>
      </div>

      <SectionMarquee edge="bottom" variant="dark" />
    </section>
  );
}
