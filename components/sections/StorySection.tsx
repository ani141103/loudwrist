import { SectionMarquee } from "@/components/ui/SectionMarquee";

const STORY_PANELS = [
  {
    id: "story-1",
    label: "Story panel 1 — Screen",
    bgClass: "bg-story-1",
    tagBgClass: "bg-hero",
    eyebrow: "01 / THE SCREEN",
    headline: "WEAR IT LOUD.",
    body: "Big numbers. Zero clutter. Cut to read in a single glance from across the street.",
    align: "right" as const,
  },
  {
    id: "story-2",
    label: "Story panel 2 — Crown",
    bgClass: "bg-story-2",
    tagBgClass: "bg-story-1",
    eyebrow: "02 / THE CROWN",
    headline: "HEAVY HARDWARE.",
    body: "Sharp edges, solid weight, and a ridged side dial made to grab and turn.",
    align: "left" as const,
  },
  {
    id: "story-3",
    label: "Story panel 3 — Strap",
    bgClass: "bg-story-3",
    tagBgClass: "bg-paper",
    eyebrow: "03 / THE STRAP",
    headline: "CURVED TO GRIP.",
    body: "Sculpted around the wrist, locked down with a blocky metal buckle and keeper.",
    align: "right" as const,
  },
] as const;

export function StorySection() {
  return (
    <section id="story" aria-label="Story" className="w-full">
      {STORY_PANELS.map((panel) => (
        <div
          key={panel.id}
          id={panel.id}
          aria-label={panel.label}
          className="relative h-svh w-full overflow-hidden"
        >
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 z-0 border-b-4 border-ink ${panel.bgClass}`}
          />
          <div
            className={`relative z-20 flex h-full w-full flex-col justify-end px-4 pt-6 sm:px-8 lg:justify-center lg:px-14 ${
              panel.id === "story-3" ? "pb-10 sm:pb-12" : "pb-6"
            }`}
          >
            <div
              data-story-copy
              className={`w-full border-4 border-ink bg-paper p-4 shadow-[6px_6px_0_var(--ink)] sm:p-6 lg:w-[44%] lg:max-w-[500px] ${
                panel.align === "right" ? "lg:ml-auto" : ""
              }`}
            >
              <span
                className={`inline-block border-2 border-ink px-2.5 py-0.5 font-display text-xs font-black tracking-widest text-ink uppercase sm:text-sm ${panel.tagBgClass}`}
              >
                {panel.eyebrow}
              </span>
              <h2 className="mt-2 font-display text-4xl leading-[0.9] font-black tracking-tight text-ink uppercase sm:mt-3 sm:text-6xl lg:text-7xl">
                {panel.headline}
              </h2>
              <p className="mt-2 text-sm leading-snug font-bold text-ink sm:mt-3 sm:text-base">
                {panel.body}
              </p>
            </div>
          </div>
          {panel.id === "story-3" ? (
            <SectionMarquee edge="bottom" variant="lime" />
          ) : null}
        </div>
      ))}
    </section>
  );
}
