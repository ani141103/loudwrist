export function ExplodedSection() {
  return (
    <section
      id="exploded"
      aria-label="Exploded"
      className="relative h-svh w-full overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 border-b-4 border-ink bg-exploded"
      />
      <div className="relative z-20 flex h-full w-full flex-col justify-end px-4 pt-6 pb-6 sm:px-8 lg:justify-center lg:px-12">
        <div
          data-story-copy
          className="flex w-full flex-col gap-3 lg:flex-row lg:items-center lg:justify-between"
        >
          <div className="w-full border-4 border-ink bg-paper p-4 shadow-[5px_5px_0_var(--ink)] lg:w-[29%]">
            <span className="inline-block border-2 border-ink bg-hero px-2.5 py-0.5 font-display text-xs font-black tracking-widest text-ink uppercase sm:text-sm">
              04 / THE BUILD
            </span>
            <h2 className="mt-2 font-display text-4xl leading-[0.9] font-black tracking-tight text-ink uppercase sm:text-5xl xl:text-6xl">
              STACKED CLEAN.
            </h2>
          </div>

          <div className="w-full border-4 border-ink bg-ink p-4 text-paper shadow-[5px_5px_0_var(--paper)] lg:w-[29%]">
            <p className="font-display text-xl leading-tight font-black tracking-wide uppercase sm:text-2xl">
              Ten separate parts.
            </p>
            <p className="mt-1.5 text-sm leading-snug font-bold text-paper sm:text-base">
              Crystal, display, hollow case, board, cell, crown, straps and
              backplate locked into one block.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
