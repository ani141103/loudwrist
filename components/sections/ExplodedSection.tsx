import {
  EXPLODED_LABELS,
  EXPLODED_SECTION_HEIGHT_SVH,
  type ExplodedLabelId,
} from "@/lib/config";
import { AnimatedHeadline } from "@/components/ui/AnimatedHeadline";
import { SectionBackdrop } from "@/components/ui/SectionBackdrop";

const LABEL_POSITION_CLASSES: Record<ExplodedLabelId, string> = {
  glass: "left-4 top-[92px] lg:left-[8%] lg:top-[124px]",
  strapTop: "hidden lg:block lg:left-[45%] lg:top-[116px]",
  crown: "hidden lg:block lg:right-[14%] lg:top-[19%]",
  chip: "right-4 top-[92px] lg:left-auto lg:right-[20%] lg:top-auto lg:bottom-[15%]",
  screen: "left-3 bottom-[78px] lg:left-[18%] lg:bottom-[15%]",
  caseBody: "hidden lg:block lg:left-[38%] lg:bottom-[10%]",
  battery:
    "left-1/2 -translate-x-1/2 bottom-[78px] lg:left-[56%] lg:-translate-x-0 lg:bottom-[12%]",
  backPlate: "right-3 bottom-[78px] lg:right-[7%] lg:bottom-[23%]",
};

export function ExplodedSection() {
  return (
    <section
      id="exploded"
      aria-label="Exploded watch view"
      aria-describedby="exploded-desc"
      style={{ height: `${EXPLODED_SECTION_HEIGHT_SVH}svh` }}
      className="relative w-full"
    >
      <p id="exploded-desc" className="sr-only">
        Interactive exploded view separating the LW-01 smartwatch into glass,
        screen, case, battery, chip, back plate, crown, and straps as you
        scroll.
      </p>

      {/* Full-section yellow background behind the fixed 3D Canvas */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 border-b-4 border-ink bg-exploded"
      />

      {/* Sticky backdrop & bright card behind the 3D watch for strong contrast */}
      <div
        data-exploded-sticky
        aria-hidden="true"
        className="pointer-events-none sticky top-0 z-0 h-svh w-full overflow-hidden"
      >
        <SectionBackdrop sectionId="exploded" borderClassName="" />
        <div
          data-exploded-stage
          className="absolute right-[max(1rem,env(safe-area-inset-right))] left-[max(1rem,env(safe-area-inset-left))] top-[82px] bottom-[68px] border-4 border-ink bg-paper shadow-[6px_6px_0_var(--ink)] lg:inset-x-8 lg:top-[108px] lg:bottom-8"
        />
      </div>

      {/* Sticky foreground copy & leader-line label overlay in front of the Canvas */}
      <div className="pointer-events-none sticky top-0 z-20 -mt-[100svh] h-svh w-full overflow-hidden">
        <div data-story-copy className="relative h-full w-full">
          {/* Top header */}
          <div className="absolute right-[max(1rem,env(safe-area-inset-right))] left-[max(1rem,env(safe-area-inset-left))] top-3 flex items-start justify-between gap-3 lg:inset-x-8 lg:top-5">
            <div
              data-exploded-header
              className="border-4 border-ink bg-paper px-3 py-2 shadow-[4px_4px_0_var(--ink)] lg:px-4 lg:py-2.5"
            >
              <span className="inline-block border-2 border-ink bg-hero px-2 py-0.5 font-display text-[11px] font-black tracking-widest text-ink uppercase sm:text-xs">
                04 / THE BUILD
              </span>
              <AnimatedHeadline
                text="STACKED CLEAN."
                as="h2"
                className="mt-1 font-display text-3xl leading-[0.88] font-black tracking-tight text-ink uppercase sm:text-5xl"
              />
            </div>

            <div className="hidden max-w-sm border-4 border-ink bg-ink px-4 py-2.5 text-paper shadow-[4px_4px_0_var(--paper)] lg:block">
              <p className="font-display text-xl leading-tight font-black tracking-wide uppercase">
                Ten separate parts.
              </p>
              <p className="mt-1 text-xs leading-snug font-bold text-paper">
                Crystal, display, hollow case, cell, board, crown, straps and
                backplate locked into one block.
              </p>
            </div>
          </div>

          {/* Mobile compact bottom summary */}
          <div className="absolute right-[max(1rem,env(safe-area-inset-right))] left-[max(1rem,env(safe-area-inset-left))] bottom-3 border-4 border-ink bg-ink px-3 py-2 text-paper shadow-[4px_4px_0_var(--paper)] lg:hidden">
            <p className="font-display text-base leading-tight font-black tracking-wide uppercase">
              Ten separate parts — crystal to backplate.
            </p>
          </div>
        </div>

        {/* Exploded part labels + SVG leader lines (shown only when separated) */}
        <div
          data-exploded-labels
          aria-hidden="true"
          style={{ opacity: 0 }}
          className="pointer-events-none absolute inset-0"
        >
          <svg
            aria-hidden="true"
            className="absolute inset-0 h-full w-full overflow-visible"
          >
            {EXPLODED_LABELS.map((item) => (
              <g
                key={item.id}
                className={item.mobile ? undefined : "hidden lg:inline"}
              >
                <line
                  data-exploded-line={item.id}
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="0"
                  stroke="var(--ink)"
                  strokeWidth="2"
                />
                <circle
                  data-exploded-dot={item.id}
                  cx="0"
                  cy="0"
                  r="4"
                  fill="var(--bg-hero)"
                  stroke="var(--ink)"
                  strokeWidth="2"
                />
              </g>
            ))}
          </svg>

          {EXPLODED_LABELS.map((item) => (
            <span
              key={item.id}
              data-exploded-pill={item.id}
              className={`absolute border-[3px] border-ink bg-paper px-2 py-0.5 font-display text-xs leading-none font-black tracking-wide text-ink uppercase shadow-[2px_2px_0_var(--ink)] sm:px-2.5 sm:py-1 sm:text-sm ${LABEL_POSITION_CLASSES[item.id]}`}
            >
              {item.label}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
