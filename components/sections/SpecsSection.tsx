"use client";

import { SPEC_ROWS } from "@/lib/config";
import { AnimatedHeadline } from "@/components/ui/AnimatedHeadline";
import { RevealTableRow } from "@/components/ui/RevealOnView";
import { SectionBackdrop } from "@/components/ui/SectionBackdrop";
import { SectionMarquee } from "@/components/ui/SectionMarquee";

export function SpecsSection() {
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
      id="specs"
      aria-label="Specifications"
      className="relative min-h-svh w-full overflow-hidden lg:h-svh"
    >
      <SectionBackdrop sectionId="specs" />

      <div className="relative z-20 flex h-full w-full flex-col justify-center gap-2 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(2.75rem,calc(env(safe-area-inset-bottom)+2.25rem))] sm:px-6 lg:flex-row lg:items-center lg:gap-8 lg:px-12 lg:pt-5 lg:pb-12">
        {/* Side-view watch stage: top band on mobile, left column on desktop */}
        <div
          data-specs-stage
          aria-hidden="true"
          className="order-1 h-[28svh] w-full shrink-0 lg:h-[78%] lg:w-[34%]"
        />

        {/* Spec table content */}
        <div
          data-story-copy
          className="order-2 flex flex-col justify-center lg:min-h-0 lg:flex-1 lg:w-[64%]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="inline-block border-2 border-ink bg-hero px-2 py-0.5 font-display text-[11px] font-black tracking-widest text-ink uppercase sm:text-xs">
                SPEC SHEET // NUMBERS
              </span>
              <AnimatedHeadline
                text="LW-01 SPEC SHEET"
                as="h2"
                className="mt-1 font-display text-3xl leading-[0.88] font-black tracking-tight text-ink uppercase sm:text-5xl xl:text-6xl"
              />
            </div>

            <p className="border-2 border-ink bg-exploded px-2.5 py-1 font-display text-xs font-black tracking-wider text-ink uppercase shadow-[3px_3px_0_var(--ink)] -rotate-1 sm:text-sm">
              Concept values for a fictional product.
            </p>
          </div>

          <div className="mt-2.5 border-4 border-ink bg-paper shadow-[6px_6px_0_var(--ink)] sm:mt-3">
            <table className="w-full border-collapse text-left">
              <tbody>
                {SPEC_ROWS.map((row, index) => (
                  <RevealTableRow
                    key={row.label}
                    delayMs={Math.min(index * 20, 180)}
                    className="border-b-2 border-ink last:border-b-0 hover:bg-story-1"
                  >
                    <th
                      scope="row"
                      className="w-[44%] px-3 py-1.5 font-display text-sm font-black tracking-wide text-ink uppercase sm:px-4 lg:py-1 xl:py-1.5 lg:text-base"
                    >
                      {row.label}
                    </th>
                    <td className="px-3 py-1.5 text-xs font-bold text-ink sm:px-4 sm:text-sm lg:py-1 xl:py-1.5">
                      {row.value}
                    </td>
                  </RevealTableRow>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-3 sm:mt-4">
            <button
              type="button"
              onClick={handleScrollToConfigurator}
              className="cursor-pointer border-4 border-ink bg-hero px-5 py-2.5 font-display text-lg leading-none font-black tracking-wider text-ink uppercase shadow-[4px_4px_0_var(--ink)] transition-[transform,box-shadow] duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-story-1 hover:shadow-[6px_6px_0_var(--ink)] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none focus-visible:outline-4 focus-visible:outline-ink focus-visible:outline-offset-2 motion-reduce:transition-none sm:px-7 sm:py-3 sm:text-xl"
            >
              Build yours
            </button>
          </div>
        </div>
      </div>

      <SectionMarquee edge="bottom" variant="yellow" />
    </section>
  );
}
