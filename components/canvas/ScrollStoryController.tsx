"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  computeStagePose,
  EXPLODED_LABELS,
  EXPLODED_SECTION_HEIGHT_SVH,
  getSectionIndex,
  SECTION_IDS,
  SECTION_POSES,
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

function computeCopyFadeOpacity(dist: number): number {
  if (dist >= 0.44) return 0;
  if (dist > 0.14) {
    return 1 - smoothstep(0.14, 0.44, dist);
  }
  return 1;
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
    let specsOverflowPx = 0;
    let specsWorldPerPx = 0;

    const heroIdx = getSectionIndex("hero");
    const featuresIdx = getSectionIndex("features");
    const explodedIdx = getSectionIndex("exploded");
    const configuratorIdx = getSectionIndex("configurator");
    const specsIdx = getSectionIndex("specs");
    const footerIdx = getSectionIndex("footer");

    const sectionEls = SECTION_IDS.map((id) => document.getElementById(id));
    const featuresEl = sectionEls[featuresIdx];
    const explodedEl = sectionEls[explodedIdx];
    const configuratorEl = sectionEls[configuratorIdx];
    const specsEl = sectionEls[specsIdx];
    const footerEl = sectionEls[footerIdx];

    const featuresStageEl =
      featuresEl?.querySelector<HTMLElement>("[data-features-stage]") ?? null;
    const configuratorStageEl =
      configuratorEl?.querySelector<HTMLElement>("[data-configurator-stage]") ??
      null;
    const configuratorPanelEl =
      configuratorEl?.querySelector<HTMLElement>("[data-configurator-panel]") ??
      null;
    const specsStageEl =
      specsEl?.querySelector<HTMLElement>("[data-specs-stage]") ?? null;
    const footerStageEl =
      footerEl?.querySelector<HTMLElement>("[data-footer-stage]") ?? null;

    const copyEls = sectionEls.map((el, index) =>
      index === configuratorIdx
        ? null
        : (el?.querySelector<HTMLElement>("[data-story-copy]") ?? null),
    );

    const setConfiguratorPanelInteractive = (interactive: boolean) => {
      if (!configuratorPanelEl) return;
      if (interactive) {
        configuratorPanelEl.style.pointerEvents = "";
        configuratorPanelEl.removeAttribute("aria-hidden");
        configuratorPanelEl.inert = false;
      } else {
        configuratorPanelEl.style.pointerEvents = "none";
        configuratorPanelEl.setAttribute("aria-hidden", "true");
        configuratorPanelEl.inert = true;
      }
    };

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
        return index === explodedIdx
          ? window.innerHeight * (EXPLODED_SECTION_HEIGHT_SVH / 100)
          : window.innerHeight;
      });

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      viewportHeight = vh;
      const isDesktop = vw >= 1024;
      scrollStoryRef.current.isDesktop = isDesktop;

      const featRect = measureChildRect(featuresEl, featuresStageEl);
      if (featRect) {
        scrollStoryRef.current.featuresPose = computeStagePose(
          featRect,
          vw,
          vh,
          isDesktop,
          0.84,
          isDesktop ? 0.76 : 0.44,
        );
      }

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

      const specsRect = measureChildRect(specsEl, specsStageEl);
      if (specsRect) {
        scrollStoryRef.current.specsPose = computeStagePose(
          specsRect,
          vw,
          vh,
          isDesktop,
          0.84,
          isDesktop ? 0.82 : 0.4,
        );
      }

      const specsCam =
        SECTION_POSES.specs[isDesktop ? "desktop" : "mobile"].camera;
      const specsWatchZ =
        SECTION_POSES.specs[isDesktop ? "desktop" : "mobile"].position[2];
      const specsDistance = Math.max(specsCam.position[2] - specsWatchZ, 0.1);
      const specsWorldH =
        2 * specsDistance * Math.tan((specsCam.fov * Math.PI) / 360);
      specsWorldPerPx = vh > 0 ? specsWorldH / vh : 0;
      specsOverflowPx = isDesktop
        ? 0
        : Math.max(0, (sectionHeights[specsIdx] ?? vh) - vh);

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
      const expStart = sectionTops[explodedIdx];
      const cfgStart = sectionTops[configuratorIdx];
      const explodedHeight = sectionHeights[explodedIdx];
      const stickyViewportHeight =
        explodedHeight > 0
          ? explodedHeight * (100 / EXPLODED_SECTION_HEIGHT_SVH)
          : vh;
      const stickySpan = Math.max(
        explodedHeight - stickyViewportHeight,
        1,
      );
      const expUnpin = Math.min(expStart + stickySpan, cfgStart);

      const specsStart = sectionTops[specsIdx];
      const footerStart = sectionTops[footerIdx];
      const specsBottom = Math.min(specsStart + specsOverflowPx, footerStart);

      let targetProgress = heroIdx;
      let targetExploded = 0;
      let specsScrollWorldY = 0;

      if (y <= sectionTops[heroIdx]) {
        targetProgress = heroIdx;
      } else if (y >= sectionTops[footerIdx]) {
        targetProgress = footerIdx;
      } else if (y >= expStart && y <= cfgStart) {
        if (y <= expUnpin) {
          targetProgress = explodedIdx;
          const u = clamp((y - expStart) / stickySpan, 0, 1);
          targetExploded = evaluateExplodedCurve(u);
        } else {
          const exitSpan = Math.max(cfgStart - expUnpin, 1);
          targetProgress =
            explodedIdx + clamp((y - expUnpin) / exitSpan, 0, 1);
          targetExploded = 0;
        }
      } else if (y >= specsStart && y < footerStart) {
        if (y <= specsBottom) {
          targetProgress = specsIdx;
          specsScrollWorldY = (y - specsStart) * specsWorldPerPx;
        } else {
          const exitSpan = Math.max(footerStart - specsBottom, 1);
          const exitFrac = clamp((y - specsBottom) / exitSpan, 0, 1);
          targetProgress = specsIdx + exitFrac;
          if (!scrollStoryRef.current.isDesktop) {
            const holdExitY = Math.min(
              y - specsStart,
              specsOverflowPx + 0.38 * exitSpan,
            );
            const clearBlend = smoothstep(0.42, 0.72, exitFrac);
            specsScrollWorldY = holdExitY * specsWorldPerPx * (1 - clearBlend);
          }
        }
      } else {
        for (let i = 0; i < SECTION_IDS.length - 1; i++) {
          if (i === explodedIdx || i === specsIdx) continue;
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
      let activeIndex = footerIdx;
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
          lastActiveIndex === configuratorIdx &&
          activeIndex !== configuratorIdx
        ) {
          useWatchStore.getState().resetView();
        }
        lastActiveIndex = activeIndex;
      }

      scrollStoryRef.current.targetProgress = targetProgress;
      scrollStoryRef.current.targetExploded = targetExploded;
      scrollStoryRef.current.specsScrollWorldY = specsScrollWorldY;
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
        if (i === explodedIdx) {
          if (y < expStart) {
            dist = (expStart - y) / stickyViewportHeight;
          } else if (y > expUnpin) {
            dist = (y - expUnpin) / stickyViewportHeight;
          }
        } else if (i === specsIdx) {
          if (y < specsStart) {
            dist = (specsStart - y) / vh;
          } else if (y > specsBottom) {
            dist = (y - specsBottom) / vh;
          }
        } else {
          const height = Math.max(sectionHeights[i] || vh, 1);
          dist = Math.abs(y - sectionTops[i]) / height;
        }

        const opacity = computeCopyFadeOpacity(dist);
        copyEl.style.opacity = opacity.toFixed(3);
        copyEl.style.pointerEvents = opacity < 0.1 ? "none" : "";
      }

      // Fade mobile Configurator drawer cleanly while exiting toward Specs so it never covers the watch
      if (configuratorPanelEl) {
        if (
          scrollStoryRef.current.isDesktop ||
          reducedMotion ||
          y <= cfgStart ||
          y >= specsStart
        ) {
          configuratorPanelEl.style.opacity = "";
          setConfiguratorPanelInteractive(true);
        } else {
          const exitDist = (y - cfgStart) / vh;
          const opacity = computeCopyFadeOpacity(exitDist);
          configuratorPanelEl.style.opacity = opacity.toFixed(3);
          setConfiguratorPanelInteractive(opacity >= 0.1);
        }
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
      if (configuratorPanelEl) {
        configuratorPanelEl.style.opacity = "";
        setConfiguratorPanelInteractive(true);
      }
    };
  }, []);

  return null;
}
