"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import {
  HERO_COLOR_PRESETS,
  HERO_FLOATING_STICKERS,
} from "@/lib/config";
import { AnimatedHeadline } from "@/components/ui/AnimatedHeadline";
import { SectionBackdrop } from "@/components/ui/SectionBackdrop";
import { SectionMarquee } from "@/components/ui/SectionMarquee";
import { useWatchStore } from "@/store/useWatchStore";

export function HeroSection() {
  const caseFinish = useWatchStore((state) => state.caseFinish);
  const strapColor = useWatchStore((state) => state.strapColor);
  const setCaseFinish = useWatchStore((state) => state.setCaseFinish);
  const setStrapColor = useWatchStore((state) => state.setStrapColor);

  const scrollCueRef = useRef<HTMLButtonElement | null>(null);

  const scrollToSection = (id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    target.scrollIntoView({
      behavior: reducedMotion ? "auto" : "smooth",
      block: "start",
    });
  };

  useEffect(() => {
    document.documentElement.setAttribute("data-ready", "true");

    const cue = scrollCueRef.current;
    if (!cue) return;

    const hideCue = () => {
      if (document.activeElement === cue) {
        cue.blur();
      }
      cue.style.opacity = "0";
      cue.style.pointerEvents = "none";
      cue.setAttribute("aria-hidden", "true");
      cue.tabIndex = -1;
    };

    if (window.scrollY > 12 || window.location.hash.length > 1) {
      hideCue();
      return;
    }

    const onScroll = () => {
      if (window.scrollY > 12) {
        hideCue();
        window.removeEventListener("scroll", onScroll);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <section
      id="hero"
      aria-label="Hero"
      data-backdrop-active="true"
      data-backdrop-near="true"
      className="relative h-svh w-full overflow-hidden"
    >
      <SectionBackdrop sectionId="hero" />

      <div
        data-story-copy
        className="relative z-20 h-full w-full"
      >
        {/* Floating config-driven stickers positioned around (never over) the watch */}
        <div
          data-hero-stickers
          aria-hidden="true"
          style={{ "--hero-px": "0", "--hero-py": "0" } as CSSProperties}
          className="pointer-events-none absolute inset-0"
        >
          {HERO_FLOATING_STICKERS.map((sticker) => (
            <div
              key={sticker.id}
              data-floating-sticker={sticker.id}
              style={{ animationDelay: `${sticker.delayMs}ms` }}
              className={`lw-hero-sticker pointer-events-none absolute ${
                sticker.desktopOnly
                  ? "hidden lg:inline-block"
                  : "hidden [@media(min-width:380px)_and_(min-height:700px)]:inline-block"
              } ${sticker.positionClass}`}
            >
              <div
                className="lw-hero-sticker-parallax"
                style={
                  {
                    "--sticker-shift": `${sticker.shiftPx}px`,
                    "--sticker-rot": `${sticker.rotDeg}deg`,
                  } as CSSProperties
                }
              >
                <div
                  style={
                    {
                      "--sticker-hover-rot": `${sticker.hoverRotDeg}deg`,
                    } as CSSProperties
                  }
                  className={`lw-hero-sticker-box select-none border-[3px] border-ink px-2.5 py-1 font-display text-xs font-black tracking-wider text-ink uppercase shadow-[3px_3px_0_var(--ink)] lg:px-3 lg:py-1.5 lg:text-[17px] lg:shadow-[4px_4px_0_var(--ink)] xl:border-4 xl:px-4 xl:py-1.5 xl:text-[20px] xl:shadow-[5px_5px_0_var(--ink)] ${sticker.bgClass} ${sticker.tiltClass}`}
                >
                  {sticker.text}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="flex h-full w-full flex-col justify-center gap-1 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] pt-[max(0.5rem,env(safe-area-inset-top))] pb-[max(2.25rem,calc(env(safe-area-inset-bottom)+1.75rem))] sm:px-8 lg:gap-0 lg:px-14 lg:py-12">
          <div
            data-hero-stage
            aria-hidden="true"
            className="h-[34svh] [@media(max-width:1023px)_and_(min-height:760px)]:h-[36svh] w-full shrink-0 lg:hidden"
          />
          <div
            data-hero-copy-block
            className="w-full [@media(max-width:1023px)_and_(min-height:760px)]:py-3 lg:w-[48%] lg:max-w-[560px]"
          >
            <span className="inline-block border-[3px] border-ink bg-story-1 px-2.5 py-0.5 font-display text-xs font-black tracking-widest text-ink uppercase shadow-[3px_3px_0_var(--ink)] sm:text-sm">
              LW-01 // DROP 01
            </span>

            <AnimatedHeadline
              text="LOUDWRIST"
              as="h1"
              immediate
              className="mt-1.5 whitespace-nowrap font-display text-[44px] leading-[0.88] font-black tracking-tight text-ink uppercase [@media(max-width:1023px)_and_(min-height:760px)]:mt-2.5 [@media(max-width:1023px)_and_(min-height:760px)]:text-[54px] sm:mt-3 sm:text-7xl lg:text-8xl xl:text-9xl"
            />

          <p className="mt-1.5 max-w-md text-sm leading-snug font-bold text-ink sm:mt-3 sm:text-lg">
            Built loud for the block. Zero apologies.
          </p>

          {/* Try-It Color Swatches synced with Zustand store */}
          <fieldset className="mt-2.5 sm:mt-4">
            <legend className="sr-only">Try a color finish and strap combination</legend>
            <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
              <span
                aria-hidden="true"
                className="font-display text-xs font-black tracking-widest text-ink uppercase sm:text-sm"
              >
                TRY A COLOR
              </span>
              <div className="flex items-center gap-2">
                {HERO_COLOR_PRESETS.map((preset) => {
                  const isChecked =
                    caseFinish === preset.caseFinish &&
                    strapColor === preset.strapColor;
                  return (
                    <label
                      key={preset.id}
                      className="relative cursor-pointer select-none"
                    >
                      <input
                        type="radio"
                        name="hero-color-preset"
                        value={preset.id}
                        checked={isChecked}
                        onChange={() => {
                          setCaseFinish(preset.caseFinish);
                          setStrapColor(preset.strapColor);
                        }}
                        aria-label={preset.ariaLabel}
                        className="peer sr-only"
                      />
                      <span
                        className="flex size-7 overflow-hidden border-[3px] border-ink shadow-[2px_2px_0_var(--ink)] transition-transform hover:-translate-y-0.5 peer-checked:-translate-y-0.5 peer-checked:shadow-[4px_4px_0_var(--ink)] peer-checked:ring-2 peer-checked:ring-paper peer-focus-visible:outline-4 peer-focus-visible:outline-ink peer-focus-visible:outline-offset-2 sm:size-8"
                      >
                        <span
                          aria-hidden="true"
                          style={{ backgroundColor: preset.caseSwatch }}
                          className="h-full w-1/2"
                        />
                        <span
                          aria-hidden="true"
                          style={{ backgroundColor: preset.strapSwatch }}
                          className="h-full w-1/2 border-l-2 border-ink"
                        />
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          </fieldset>

          <div className="mt-3 flex items-center gap-3 sm:mt-5">
            <button
              type="button"
              onClick={() => scrollToSection("configurator")}
              className="cursor-pointer border-4 border-ink bg-paper px-5 py-2 font-display text-lg leading-none font-black tracking-wider text-ink uppercase shadow-[4px_4px_0_var(--ink)] transition-transform hover:bg-story-1 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none focus-visible:outline-4 focus-visible:outline-ink focus-visible:outline-offset-2 sm:px-7 sm:py-3.5 sm:text-2xl"
            >
              Build Yours
            </button>
          </div>

          <nav
            aria-label="Quick section links"
            className="mt-2.5 hidden flex-nowrap items-center gap-1.5 [@media(min-width:380px)_and_(min-height:700px)]:flex sm:mt-3.5 sm:gap-2"
          >
            <a
              href="#story-1"
              className="whitespace-nowrap border-2 border-ink bg-paper px-2.5 py-1 font-display text-xs font-black tracking-wide text-ink uppercase shadow-[2px_2px_0_var(--ink)] hover:bg-story-1 focus-visible:outline-4 focus-visible:outline-ink focus-visible:outline-offset-2 sm:text-sm"
            >
              Story
            </a>
            <a
              href="#features"
              className="whitespace-nowrap border-2 border-ink bg-paper px-2.5 py-1 font-display text-xs font-black tracking-wide text-ink uppercase shadow-[2px_2px_0_var(--ink)] hover:bg-story-1 focus-visible:outline-4 focus-visible:outline-ink focus-visible:outline-offset-2 sm:text-sm"
            >
              Features
            </a>
            <a
              href="#exploded"
              className="whitespace-nowrap border-2 border-ink bg-paper px-2.5 py-1 font-display text-xs font-black tracking-wide text-ink uppercase shadow-[2px_2px_0_var(--ink)] hover:bg-story-1 focus-visible:outline-4 focus-visible:outline-ink focus-visible:outline-offset-2 sm:text-sm"
            >
              Build
            </a>
            <a
              href="#specs"
              className="whitespace-nowrap border-2 border-ink bg-paper px-2.5 py-1 font-display text-xs font-black tracking-wide text-ink uppercase shadow-[2px_2px_0_var(--ink)] hover:bg-story-1 focus-visible:outline-4 focus-visible:outline-ink focus-visible:outline-offset-2 sm:text-sm"
            >
              Specs
            </a>
          </nav>
        </div>
      </div>
      </div>

      {/* Scroll cue fading after initial scroll */}
      <button
        ref={scrollCueRef}
        type="button"
        onClick={() => scrollToSection("story-1")}
        aria-label="Scroll to next section"
        className="absolute right-4 bottom-9 z-20 hidden cursor-pointer items-center gap-1 border-2 border-ink bg-paper px-2.5 py-1 font-display text-xs font-black tracking-widest text-ink uppercase shadow-[2px_2px_0_var(--ink)] transition-opacity duration-200 hover:bg-story-1 focus-visible:outline-4 focus-visible:outline-ink focus-visible:outline-offset-2 [@media(min-width:380px)_and_(min-height:700px)]:inline-flex lg:right-auto lg:left-1/2 lg:-translate-x-1/2"
      >
        <span>SCROLL</span>
        <span aria-hidden="true">↓</span>
      </button>

      <SectionMarquee edge="bottom" variant="dark" />
    </section>
  );
}
