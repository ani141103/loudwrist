"use client";

import { useEffect, useId } from "react";
import { SECTION_BACKDROPS, type BlobToken, type SectionId } from "@/lib/config";

const BLOB_CLASS_MAP: Record<BlobToken, string> = {
  hero: "lw-blob-hero",
  "story-1": "lw-blob-story-1",
  paper: "lw-blob-paper",
  "story-3": "lw-blob-story-3",
  exploded: "lw-blob-exploded",
  configurator: "lw-blob-configurator",
  cobalt: "lw-blob-cobalt",
  crimson: "lw-blob-crimson",
};

interface SectionBackdropProps {
  sectionId: SectionId;
  borderClassName?: string;
}

export function SectionBackdrop({
  sectionId,
  borderClassName = "border-b-4 border-ink",
}: SectionBackdropProps) {
  const cfg = SECTION_BACKDROPS[sectionId];
  const rawId = useId();
  const ringId = `badge-ring-${sectionId}-${rawId.replace(/:/g, "")}`;

  useEffect(() => {
    if (sectionId !== "hero") return;
    const params = new URLSearchParams(window.location.search);
    const raw = (params.get("backdrop") ?? params.get("hero") ?? "")
      .trim()
      .toLowerCase();
    if (raw === "soft" || raw === "hybrid" || raw === "off") {
      document.documentElement.setAttribute("data-backdrop", raw);
    }
  }, [sectionId]);

  const stageClipClass =
    cfg.stageBounded === "configurator-stage"
      ? "h-[48%] lg:h-full lg:right-[440px] xl:right-[480px]"
      : "inset-0";

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 z-0 overflow-hidden ${borderClassName} ${cfg.baseClass} ${
        cfg.isDark ? "lw-backdrop-dark" : ""
      }`}
    >
      {/* Pre-softened radial-gradient blobs: displayed only on active + neighbour sections, animated only on active section */}
      <div
        className={`lw-backdrop-layer-blobs pointer-events-none absolute ${stageClipClass}`}
      >
        {cfg.blobs.map((blob, index) => (
          <div
            key={`${sectionId}-blob-${index}`}
            className={`lw-backdrop-blob lw-backdrop-drift-${blob.drift} ${BLOB_CLASS_MAP[blob.token]} ${blob.opacityClass ?? ""} absolute aspect-square rounded-full ${blob.className}`}
          />
        ))}
      </div>

      {/* Shared tiled micro-dot grain (single CSS pattern across site, hybrid mode only) */}
      <div className="lw-backdrop-layer-hybrid pointer-events-none absolute inset-0">
        <div className="lw-backdrop-grain absolute inset-0" />
      </div>

      {/* Section badge: spinning circular ring where clear, otherwise tilted flat sticker */}
      <div className="lw-backdrop-layer-hybrid pointer-events-none absolute inset-0">
        {cfg.badge.kind === "spin" ? (
          <div className={`absolute ${cfg.badge.positionClass}`}>
            <svg
              viewBox="0 0 140 140"
              className="lw-backdrop-spin h-full w-full overflow-visible"
            >
              <defs>
                <path
                  id={ringId}
                  d="M 70, 70 m -46, 0 a 46,46 0 1,1 92,0 a 46,46 0 1,1 -92,0"
                />
              </defs>
              <circle
                cx="70"
                cy="70"
                r="64"
                fill={`var(--${cfg.badge.bgClass === "bg-hero" ? "bg-hero" : "bg-story-1"})`}
                stroke="var(--ink)"
                strokeWidth="4"
              />
              <circle
                cx="70"
                cy="70"
                r="28"
                fill={`var(--${cfg.baseClass.replace("bg-", "bg-")})`}
                stroke="var(--ink)"
                strokeWidth="4"
              />
              <circle cx="70" cy="70" r="6" fill="var(--ink)" />
              <text
                fill="var(--ink)"
                fontSize="11.5"
                fontWeight="900"
                letterSpacing="1.6"
                className="font-display uppercase"
              >
                <textPath href={`#${ringId}`} startOffset="0%">
                  {cfg.badge.text}
                </textPath>
              </text>
            </svg>
          </div>
        ) : (
          <div
            className={`lw-backdrop-badge absolute border-[3px] border-ink px-2.5 py-1 font-display text-xs font-black tracking-wider text-ink uppercase shadow-[3px_3px_0_var(--ink)] sm:text-sm ${cfg.badge.bgClass} ${cfg.badge.positionClass} ${cfg.badge.tiltClass ?? ""}`}
          >
            {cfg.badge.text}
          </div>
        )}
      </div>
    </div>
  );
}
