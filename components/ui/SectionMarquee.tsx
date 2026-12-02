const MARQUEE_PHRASES = [
  "FICTIONAL CONCEPT",
  "LW-01",
  "WEAR IT LOUD",
  "FIVE FINISHES",
  "SIX STRAPS",
] as const;

interface SectionMarqueeProps {
  edge?: "top" | "bottom";
  variant?: "dark" | "yellow" | "lime";
}

export function SectionMarquee({
  edge = "bottom",
  variant = "dark",
}: SectionMarqueeProps) {
  const edgeClasses =
    edge === "top"
      ? "top-0 border-b-4 border-ink"
      : "bottom-0 border-t-4 border-ink";

  const colorClasses =
    variant === "yellow"
      ? "bg-exploded text-ink"
      : variant === "lime"
        ? "bg-story-1 text-ink"
        : "bg-ink text-story-1";

  const content = `${MARQUEE_PHRASES.join("  //  ")}  //  `;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-x-0 z-0 overflow-hidden py-0.5 select-none sm:py-1 ${edgeClasses} ${colorClasses}`}
    >
      <div className="lw-marquee-track font-display text-[11px] leading-none font-black tracking-[0.18em] uppercase sm:text-xs">
        <span className="shrink-0 pr-4">{content.repeat(3)}</span>
        <span className="shrink-0 pr-4">{content.repeat(3)}</span>
      </div>
    </div>
  );
}
