"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  computeStagePose,
  EXPLODED_LABELS,
  EXPLODED_SECTION_HEIGHT_SVH,
  getSectionIndex,
  MOBILE_STAGE_BOUNDS,
  SECTION_IDS,
  SECTION_POSES,
  type ExplodedLabelId,
  type SectionId,
  type StagePose,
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
    let viewportWidth = window.innerWidth;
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
    const heroEl = sectionEls[heroIdx];
    const storyEls = (["story-1", "story-2", "story-3"] as const).map(
      (id) => sectionEls[getSectionIndex(id)],
    );
    const featuresEl = sectionEls[featuresIdx];
    const explodedEl = sectionEls[explodedIdx];
    const configuratorEl = sectionEls[configuratorIdx];
    const specsEl = sectionEls[specsIdx];
    const footerEl = sectionEls[footerIdx];

    const heroStageEl =
      heroEl?.querySelector<HTMLElement>("[data-hero-stage]") ?? null;
    const heroStickersEl =
      heroEl?.querySelector<HTMLElement>("[data-hero-stickers]") ?? null;
    const storyStageEls = storyEls.map(
      (el) => el?.querySelector<HTMLElement>("[data-story-stage]") ?? null,
    );
    const featuresStageEl =
      featuresEl?.querySelector<HTMLElement>("[data-features-stage]") ?? null;
    const explodedStickyEl =
      explodedEl?.querySelector<HTMLElement>("[data-exploded-sticky]") ?? null;
    const explodedStageEl =
      explodedEl?.querySelector<HTMLElement>("[data-exploded-stage]") ?? null;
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

    const syncBackdropAttributes = (activeIdx: number) => {
      for (let i = 0; i < sectionEls.length; i++) {
        const el = sectionEls[i];
        if (!el) continue;
        const isActive = i === activeIdx;
        const isNear = Math.abs(i - activeIdx) <= 1;
        if (isActive) {
          if (el.getAttribute("data-backdrop-active") !== "true") {
            el.setAttribute("data-backdrop-active", "true");
          }
        } else if (el.hasAttribute("data-backdrop-active")) {
          el.removeAttribute("data-backdrop-active");
        }
        if (isNear) {
          if (el.getAttribute("data-backdrop-near") !== "true") {
            el.setAttribute("data-backdrop-near", "true");
          }
        } else if (el.hasAttribute("data-backdrop-near")) {
          el.removeAttribute("data-backdrop-near");
        }
      }
    };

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
      viewportWidth = vw;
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
          isDesktop ? 0.84 : 0.74,
          isDesktop ? 0.76 : 1,
          isDesktop ? undefined : MOBILE_STAGE_BOUNDS.features,
          isDesktop ? undefined : SECTION_POSES.features.mobile.camera,
        );
      }

      const cfgRect = measureChildRect(configuratorEl, configuratorStageEl);
      if (cfgRect) {
        scrollStoryRef.current.configuratorPose = computeStagePose(
          cfgRect,
          vw,
          vh,
          isDesktop,
          isDesktop ? 0.86 : 0.75,
          1,
          isDesktop ? undefined : MOBILE_STAGE_BOUNDS.configurator,
          isDesktop ? undefined : SECTION_POSES.configurator.mobile.camera,
        );
      }

      const specsRect = measureChildRect(specsEl, specsStageEl);
      if (specsRect) {
        scrollStoryRef.current.specsPose = computeStagePose(
          specsRect,
          vw,
          vh,
          isDesktop,
          isDesktop ? 0.84 : 0.74,
          isDesktop ? 0.82 : 1,
          isDesktop ? undefined : MOBILE_STAGE_BOUNDS.specs,
          isDesktop ? undefined : SECTION_POSES.specs.mobile.camera,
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
          isDesktop ? 0.44 : 1,
          isDesktop ? undefined : MOBILE_STAGE_BOUNDS.footer,
          isDesktop ? undefined : SECTION_POSES.footer.mobile.camera,
        );
      }

      if (isDesktop) {
        scrollStoryRef.current.mobilePoses = {};
      } else {
        const nextMobilePoses: Partial<Record<SectionId, StagePose>> = {};

        const heroRect = measureChildRect(heroEl, heroStageEl);
        if (heroRect) {
          nextMobilePoses.hero = computeStagePose(
            heroRect,
            vw,
            vh,
            false,
            0.8,
            1,
            MOBILE_STAGE_BOUNDS.hero,
            SECTION_POSES.hero.mobile.camera,
          );
        }

        const storyIds = ["story-1", "story-2", "story-3"] as const;
        const storyPaddings = [0.77, 0.72, 0.72] as const;
        for (let s = 0; s < storyIds.length; s++) {
          const sId = storyIds[s];
          const sRect = measureChildRect(storyEls[s], storyStageEls[s]);
          if (sRect) {
            nextMobilePoses[sId] = computeStagePose(
              sRect,
              vw,
              vh,
              false,
              storyPaddings[s],
              1,
              MOBILE_STAGE_BOUNDS[sId],
              SECTION_POSES[sId].mobile.camera,
            );
          }
        }

        const expRect = measureChildRect(explodedStickyEl, explodedStageEl);
        if (expRect) {
          nextMobilePoses.exploded = computeStagePose(
            expRect,
            vw,
            vh,
            false,
            0.62,
            1,
            MOBILE_STAGE_BOUNDS.exploded,
            SECTION_POSES.exploded.mobile.camera,
          );
        }

        scrollStoryRef.current.mobilePoses = nextMobilePoses;
      }

      cacheExplodedOverlay();
    };

    let stickerRafId = 0;
    let pendingPxStr = "0";
    let pendingPyStr = "0";
    let lastWrittenPxStr = "0";
    let lastWrittenPyStr = "0";

    const flushHeroStickerVars = () => {
      stickerRafId = 0;
      if (!heroStickersEl) return;
      if (lastWrittenPxStr !== pendingPxStr) {
        heroStickersEl.style.setProperty("--hero-px", pendingPxStr);
        lastWrittenPxStr = pendingPxStr;
      }
      if (lastWrittenPyStr !== pendingPyStr) {
        heroStickersEl.style.setProperty("--hero-py", pendingPyStr);
        lastWrittenPyStr = pendingPyStr;
      }
    };

    const scheduleHeroStickerVars = (px: number, py: number) => {
      const nextPx = Math.abs(px) < 0.001 ? "0" : px.toFixed(3);
      const nextPy = Math.abs(py) < 0.001 ? "0" : py.toFixed(3);
      if (
        nextPx === pendingPxStr &&
        nextPy === pendingPyStr &&
        lastWrittenPxStr === nextPx &&
        lastWrittenPyStr === nextPy
      ) {
        return;
      }
      pendingPxStr = nextPx;
      pendingPyStr = nextPy;
      if (!stickerRafId) {
        stickerRafId = window.requestAnimationFrame(flushHeroStickerVars);
      }
    };

    const resetHeroPointer = () => {
      scrollStoryRef.current.heroPointer.x = 0;
      scrollStoryRef.current.heroPointer.y = 0;
      scheduleHeroStickerVars(0, 0);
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
        syncBackdropAttributes(activeIndex);
        lastActiveIndex = activeIndex;
      }

      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      scrollStoryRef.current.targetProgress = targetProgress;
      scrollStoryRef.current.targetExploded = targetExploded;
      scrollStoryRef.current.specsScrollWorldY = specsScrollWorldY;
      scrollStoryRef.current.activeIndex = activeIndex;
      if (
        !scrollStoryRef.current.isDesktop ||
        reducedMotion ||
        activeIndex !== heroIdx ||
        targetProgress >= heroIdx + 0.48
      ) {
        resetHeroPointer();
      }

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

    const finePointerQuery = window.matchMedia("(pointer: fine)");
    const handleWindowPointerMove = (event: PointerEvent) => {
      if (
        event.pointerType !== "mouse" ||
        !finePointerQuery.matches ||
        mediaQuery.matches ||
        !scrollStoryRef.current.isDesktop ||
        scrollStoryRef.current.activeIndex !== heroIdx ||
        scrollStoryRef.current.targetProgress >= heroIdx + 0.48
      ) {
        return;
      }
      const vw = Math.max(viewportWidth, 1);
      const vh = Math.max(viewportHeight, 1);
      const px = clamp((event.clientX / vw) * 2 - 1, -1, 1);
      const py = clamp((event.clientY / vh) * 2 - 1, -1, 1);
      scrollStoryRef.current.heroPointer.x = px;
      scrollStoryRef.current.heroPointer.y = py;
      scheduleHeroStickerVars(px, py);
    };

    window.addEventListener("pointermove", handleWindowPointerMove, {
      passive: true,
    });
    window.addEventListener("blur", resetHeroPointer);
    document.documentElement.addEventListener("mouseleave", resetHeroPointer);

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
      if (stickerRafId) {
        window.cancelAnimationFrame(stickerRafId);
        stickerRafId = 0;
      }
      window.removeEventListener("hashchange", handleRefresh);
      mediaQuery.removeEventListener("change", syncFromScroll);
      window.removeEventListener("pointermove", handleWindowPointerMove);
      window.removeEventListener("blur", resetHeroPointer);
      document.documentElement.removeEventListener(
        "mouseleave",
        resetHeroPointer,
      );
      scrollStoryRef.current.heroPointer.x = 0;
      scrollStoryRef.current.heroPointer.y = 0;
      if (heroStickersEl) {
        heroStickersEl.style.removeProperty("--hero-px");
        heroStickersEl.style.removeProperty("--hero-py");
      }
      ctx.revert();
      for (const copyEl of copyEls) {
        if (copyEl) {
          copyEl.style.opacity = "";
          copyEl.style.pointerEvents = "";
        }
      }
      for (const el of sectionEls) {
        if (el) {
          el.removeAttribute("data-backdrop-active");
          el.removeAttribute("data-backdrop-near");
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
