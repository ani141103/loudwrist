"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  computeStagePose,
  CONFIGURATOR_SECTION_INDEX,
  EXPLODED_LABELS,
  EXPLODED_SECTION_HEIGHT_SVH,
  EXPLODED_SECTION_INDEX,
  SECTION_IDS,
  type ExplodedLabelId,
  type StageRect,
} from "@/lib/config";
import { scrollStoryRef } from "@/lib/scrollState";
import { useWatchStore } from "@/store/useWatchStore";

const EXPLODED_RAMP_END = 0.34;
const EXPLODED_HOLD_END = 0.66;

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const u = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return u * u * (3 - 2 * u);
}

function evaluateExplodedCurve(u: number): number {
  if (u <= 0 || u >= 1) return 0;
  if (u < EXPLODED_RAMP_END) {
    return smoothstep(0, EXPLODED_RAMP_END, u);
  }
  if (u <= EXPLODED_HOLD_END) {
    return 1;
  }
  return 1 - smoothstep(EXPLODED_HOLD_END, 1, u);
}

function measureChildRect(
  sectionEl: HTMLElement | null,
  childEl: HTMLElement | null,
): StageRect | null {
  if (!sectionEl || !childEl) return null;
  const secRect = sectionEl.getBoundingClientRect();
  const childRect = childEl.getBoundingClientRect();
  return {
    left: childRect.left - secRect.left,
    top: childRect.top - secRect.top,
    width: childRect.width,
    height: childRect.height,
  };
}

export function ScrollStoryController() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });

    let disposed = false;
    let lastActiveIndex = -1;
    let sectionTops: number[] = [];
    let sectionHeights: number[] = [];
    let viewportHeight = window.innerHeight;

    const sectionEls = SECTION_IDS.map((id) => document.getElementById(id));
    const explodedEl = sectionEls[EXPLODED_SECTION_INDEX];
    const configuratorEl = sectionEls[CONFIGURATOR_SECTION_INDEX];
    const footerEl = sectionEls[SECTION_IDS.length - 1];
    const configuratorStageEl =
      configuratorEl?.querySelector<HTMLElement>("[data-configurator-stage]") ??
      null;
    const footerStageEl =
      footerEl?.querySelector<HTMLElement>("[data-footer-stage]") ?? null;

    const copyEls = sectionEls.map((el, index) =>
      index === CONFIGURATOR_SECTION_INDEX
        ? null
        : (el?.querySelector<HTMLElement>("[data-story-copy]") ?? null),
    );

    const cacheExplodedOverlay = () => {
      const overlay = scrollStoryRef.current.explodedOverlay;
      const overlayEl =
        explodedEl?.querySelector<HTMLElement>("[data-exploded-labels]") ?? null;
      overlay.overlayEl = overlayEl;

      if (!overlayEl) return;

      const overlayRect = overlayEl.getBoundingClientRect();
      const midY = overlayRect.top + overlayRect.height * 0.5;

      for (const item of EXPLODED_LABELS) {
        const id: ExplodedLabelId = item.id;
        overlay.lineEls[id] =
          overlayEl.querySelector<SVGLineElement>(
            `[data-exploded-line="${id}"]`,
          ) ?? null;
        overlay.dotEls[id] =
          overlayEl.querySelector<SVGCircleElement>(
            `[data-exploded-dot="${id}"]`,
          ) ?? null;

        const pillEl = overlayEl.querySelector<HTMLElement>(
          `[data-exploded-pill="${id}"]`,
        );
        if (!pillEl) {
          overlay.endpoints[id] = undefined;
          continue;
        }
        const pillRect = pillEl.getBoundingClientRect();
        if (pillRect.width <= 0 || pillRect.height <= 0) {
          overlay.endpoints[id] = undefined;
          continue;
        }
        const pillCenterX = pillRect.left + pillRect.width * 0.5;
        const pillCenterY = pillRect.top + pillRect.height * 0.5;
        overlay.endpoints[id] = {
          x: pillCenterX - overlayRect.left,
          y:
            pillCenterY < midY
              ? pillRect.bottom - overlayRect.top
              : pillRect.top - overlayRect.top,
        };
      }
    };

    const measureAll = () => {
      sectionTops = sectionEls.map((el) => (el ? el.offsetTop : 0));
      sectionHeights = sectionEls.map((el, index) => {
        if (el) return el.offsetHeight;
        return index === EXPLODED_SECTION_INDEX
          ? window.innerHeight * (EXPLODED_SECTION_HEIGHT_SVH / 100)
          : window.innerHeight;
      });

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      viewportHeight = vh;
      const isDesktop = vw >= 1024;
      scrollStoryRef.current.isDesktop = isDesktop;

      const cfgRect = measureChildRect(configuratorEl, configuratorStageEl);
      if (cfgRect) {
        scrollStoryRef.current.configuratorPose = computeStagePose(
          cfgRect,
          vw,
          vh,
          isDesktop,
          0.86,
          1,
        );
      }

      const ftrRect = measureChildRect(footerEl, footerStageEl);
      if (ftrRect) {
        scrollStoryRef.current.footerPose = computeStagePose(
          ftrRect,
          vw,
          vh,
          isDesktop,
          0.74,
          isDesktop ? 0.44 : 0.36,
        );
      }

      cacheExplodedOverlay();
    };

    const syncFromScroll = () => {
      if (sectionTops.length !== SECTION_IDS.length) {
        measureAll();
      }

      const y = window.scrollY;
      const vh = Math.max(viewportHeight, 1);
      const lastIdx = SECTION_IDS.length - 1;
      const expStart = sectionTops[EXPLODED_SECTION_INDEX];
      const cfgStart = sectionTops[CONFIGURATOR_SECTION_INDEX];
      const explodedHeight = sectionHeights[EXPLODED_SECTION_INDEX];
      const stickyViewportHeight =
        explodedHeight > 0
          ? explodedHeight * (100 / EXPLODED_SECTION_HEIGHT_SVH)
          : vh;
      const stickySpan = Math.max(
        explodedHeight - stickyViewportHeight,
        1,
      );
      const expUnpin = Math.min(expStart + stickySpan, cfgStart);

      let targetProgress = 0;
      let targetExploded = 0;

      if (y <= sectionTops[0]) {
        targetProgress = 0;
      } else if (y >= sectionTops[lastIdx]) {
        targetProgress = lastIdx;
      } else if (y >= expStart && y <= cfgStart) {
        if (y <= expUnpin) {
          targetProgress = EXPLODED_SECTION_INDEX;
          const u = clamp((y - expStart) / stickySpan, 0, 1);
          targetExploded = evaluateExplodedCurve(u);
        } else {
          const exitSpan = Math.max(cfgStart - expUnpin, 1);
          targetProgress =
            EXPLODED_SECTION_INDEX + clamp((y - expUnpin) / exitSpan, 0, 1);
          targetExploded = 0;
        }
      } else {
        for (let i = 0; i < lastIdx; i++) {
          if (i === EXPLODED_SECTION_INDEX) continue;
          const start = sectionTops[i];
          const end = sectionTops[i + 1];
          if (y >= start && y <= end) {
            const span = end - start;
            targetProgress = span > 0 ? i + clamp((y - start) / span, 0, 1) : i;
            break;
          }
        }
      }

      const centerY = y + vh * 0.5;
      let activeIndex = lastIdx;
      for (let i = 0; i < SECTION_IDS.length; i++) {
        const top = sectionTops[i];
        const bottom = top + sectionHeights[i];
        if (centerY >= top && centerY < bottom) {
          activeIndex = i;
          break;
        }
      }

      if (lastActiveIndex !== activeIndex) {
        if (
          lastActiveIndex === CONFIGURATOR_SECTION_INDEX &&
          activeIndex !== CONFIGURATOR_SECTION_INDEX
        ) {
          useWatchStore.getState().resetView();
        }
        lastActiveIndex = activeIndex;
      }

      scrollStoryRef.current.targetProgress = targetProgress;
      scrollStoryRef.current.targetExploded = targetExploded;
      scrollStoryRef.current.activeIndex = activeIndex;

      // Sticky overlay position in viewport CSS pixels without layout reads
      const overlay = scrollStoryRef.current.explodedOverlay;
      overlay.overlayLeft = 0;
      if (y < expStart) {
        overlay.overlayTop = expStart - y;
      } else if (y > expUnpin) {
        overlay.overlayTop = expUnpin - y;
      } else {
        overlay.overlayTop = 0;
      }

      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      for (let i = 0; i < copyEls.length; i++) {
        const copyEl = copyEls[i];
        if (!copyEl) continue;

        if (reducedMotion) {
          copyEl.style.opacity = "1";
          copyEl.style.pointerEvents = "";
          continue;
        }

        let dist = 0;
        if (i === EXPLODED_SECTION_INDEX) {
          if (y < expStart) {
            dist = (expStart - y) / stickyViewportHeight;
          } else if (y > expUnpin) {
            dist = (y - expUnpin) / stickyViewportHeight;
          }
        } else {
          const height = Math.max(sectionHeights[i] || vh, 1);
          dist = Math.abs(y - sectionTops[i]) / height;
        }

        let opacity = 1;
        if (dist >= 0.44) {
          opacity = 0;
        } else if (dist > 0.14) {
          const u = (dist - 0.14) / (0.44 - 0.14);
          opacity = 1 - u * u * (3 - 2 * u);
        }

        copyEl.style.opacity = opacity.toFixed(3);
        copyEl.style.pointerEvents = opacity < 0.1 ? "none" : "";
      }
    };

    const ctx = gsap.context(() => {
      measureAll();
      syncFromScroll();

      ScrollTrigger.create({
        trigger: document.documentElement,
        start: "top top",
        end: "bottom bottom",
        invalidateOnRefresh: true,
        onRefresh: () => {
          measureAll();
          syncFromScroll();
        },
        onUpdate: syncFromScroll,
      });
    });

    const handleRefresh = () => {
      if (!disposed) {
        ScrollTrigger.refresh();
      }
    };

    const rafId = window.requestAnimationFrame(handleRefresh);
    window.addEventListener("hashchange", handleRefresh);

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    mediaQuery.addEventListener("change", syncFromScroll);

    if ("fonts" in document) {
      document.fonts.ready.then(() => {
        if (!disposed) {
          ScrollTrigger.refresh();
        }
      });
    }

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("hashchange", handleRefresh);
      mediaQuery.removeEventListener("change", syncFromScroll);
      ctx.revert();
      for (const copyEl of copyEls) {
        if (copyEl) {
          copyEl.style.opacity = "";
          copyEl.style.pointerEvents = "";
        }
      }
    };
  }, []);

  return null;
}
