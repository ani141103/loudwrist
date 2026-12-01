"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  computeStagePose,
  CONFIGURATOR_SECTION_INDEX,
  SECTION_IDS,
  type StageRect,
} from "@/lib/config";
import { scrollStoryRef } from "@/lib/scrollState";
import { useWatchStore } from "@/store/useWatchStore";

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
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

    const sectionEls = SECTION_IDS.map((id) => document.getElementById(id));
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

    const measureAll = () => {
      sectionTops = sectionEls.map((el) => (el ? el.offsetTop : 0));
      sectionHeights = sectionEls.map((el) =>
        el ? el.offsetHeight : window.innerHeight,
      );

      const vw = window.innerWidth;
      const vh = window.innerHeight;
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
    };

    const syncFromScroll = () => {
      if (sectionTops.length !== SECTION_IDS.length) {
        measureAll();
      }

      const y = window.scrollY;
      const lastIdx = SECTION_IDS.length - 1;
      let targetProgress = 0;

      if (y <= sectionTops[0]) {
        targetProgress = 0;
      } else if (y >= sectionTops[lastIdx]) {
        targetProgress = lastIdx;
      } else {
        for (let i = 0; i < lastIdx; i++) {
          const start = sectionTops[i];
          const end = sectionTops[i + 1];
          if (y >= start && y <= end) {
            const span = end - start;
            targetProgress = span > 0 ? i + clamp((y - start) / span, 0, 1) : i;
            break;
          }
        }
      }

      const centerY = y + window.innerHeight * 0.5;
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
      scrollStoryRef.current.activeIndex = activeIndex;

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

        const height = Math.max(sectionHeights[i] || window.innerHeight, 1);
        const dist = Math.abs(y - sectionTops[i]) / height;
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
