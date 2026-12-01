"use client";

import { useEffect, useId, useRef, useState } from "react";
import {
  BASE_WATCH_PRICE,
  CASE_FINISHES,
  STRAP_COLORS,
  STRAP_MATERIALS,
  WATCH_FACES,
} from "@/lib/config";
import { useWatchStore } from "@/store/useWatchStore";

const TABS = [
  { id: "case", label: "Case" },
  { id: "strap", label: "Strap" },
  { id: "material", label: "Material" },
  { id: "face", label: "Face" },
] as const;

type ConfiguratorTabId = (typeof TABS)[number]["id"];

export function ConfiguratorSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const activePointerIdRef = useRef<number | null>(null);
  const lastXRef = useRef<number>(0);

  const [activeTab, setActiveTab] = useState<ConfiguratorTabId>("case");
  const baseId = useId();

  const caseFinish = useWatchStore((s) => s.caseFinish);
  const strapColor = useWatchStore((s) => s.strapColor);
  const strapMaterial = useWatchStore((s) => s.strapMaterial);
  const watchFace = useWatchStore((s) => s.watchFace);
  const setCaseFinish = useWatchStore((s) => s.setCaseFinish);
  const setStrapColor = useWatchStore((s) => s.setStrapColor);
  const setStrapMaterial = useWatchStore((s) => s.setStrapMaterial);
  const setWatchFace = useWatchStore((s) => s.setWatchFace);
  const resetView = useWatchStore((s) => s.resetView);

  const activeCase =
    CASE_FINISHES.find((c) => c.id === caseFinish) ?? CASE_FINISHES[0];
  const activeStrapColor =
    STRAP_COLORS.find((c) => c.id === strapColor) ?? STRAP_COLORS[0];
  const activeStrapMat =
    STRAP_MATERIALS.find((m) => m.id === strapMaterial) ?? STRAP_MATERIALS[0];
  const activeFace =
    WATCH_FACES.find((f) => f.id === watchFace) ?? WATCH_FACES[0];

  const totalPrice =
    BASE_WATCH_PRICE +
    activeCase.priceDelta +
    activeStrapColor.priceDelta +
    activeStrapMat.priceDelta +
    activeFace.priceDelta;

  const buildName = `LW-01 // ${activeCase.label.toUpperCase()}`;

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        useWatchStore.getState().setConfiguratorActive(entry.isIntersecting);
      },
      {
        rootMargin: "-49% 0px -49% 0px",
        threshold: 0,
      },
    );

    observer.observe(section);
    return () => {
      observer.disconnect();
      useWatchStore.getState().setConfiguratorActive(false);
    };
  }, []);

  useEffect(() => {
    const stageEl = stageRef.current;
    if (!stageEl) return;

    const syncStageRect = () => {
      useWatchStore.getState().setStageRect({
        left: stageEl.offsetLeft,
        top: stageEl.offsetTop,
        width: stageEl.offsetWidth,
        height: stageEl.offsetHeight,
      });
    };

    syncStageRect();

    const resizeObserver = new ResizeObserver(syncStageRect);
    resizeObserver.observe(stageEl);
    window.addEventListener("resize", syncStageRect);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("resize", syncStageRect);
      useWatchStore.getState().setStageRect(null);
    };
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    activePointerIdRef.current = e.pointerId;
    lastXRef.current = e.clientX;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerIdRef.current !== e.pointerId) return;
    const dx = e.clientX - lastXRef.current;
    lastXRef.current = e.clientX;
    if (dx !== 0) {
      useWatchStore.getState().addDragYaw(dx * 0.012);
    }
  };

  const endPointerDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerIdRef.current !== e.pointerId) return;
    activePointerIdRef.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handleStageKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      useWatchStore.getState().addDragYaw(-0.2);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      useWatchStore.getState().addDragYaw(0.2);
    }
  };

  const handleTabKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      const next = TABS[(index + 1) % TABS.length];
      setActiveTab(next.id);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      const prev = TABS[(index - 1 + TABS.length) % TABS.length];
      setActiveTab(prev.id);
    }
  };

  return (
    <section
      ref={sectionRef}
      id="configurator"
      aria-label="Configurator"
      className="relative h-svh w-full overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 border-b-4 border-ink bg-configurator"
      />

      <div className="relative z-20 flex h-full w-full flex-col lg:flex-row">
        {/* Watch stage drag zone: top 48% on mobile/portrait, left area on desktop */}
        <div
          ref={stageRef}
          role="region"
          tabIndex={0}
          aria-label="Watch preview stage. Drag horizontally or use Left and Right arrow keys to rotate."
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={endPointerDrag}
          onPointerCancel={endPointerDrag}
          onKeyDown={handleStageKeyDown}
          style={{ touchAction: "pan-y" }}
          className="relative h-[48%] w-full shrink-0 cursor-grab select-none focus-visible:outline-4 focus-visible:outline-ink focus-visible:-outline-offset-4 active:cursor-grabbing lg:h-full lg:flex-1"
        >
          <span className="pointer-events-none absolute bottom-2 left-3 border-2 border-ink bg-paper px-2 py-0.5 font-display text-xs font-extrabold tracking-wider uppercase shadow-[2px_2px_0_#0a0a0a] sm:bottom-4 sm:left-5">
            Drag to rotate
          </span>
        </div>

        {/* Configurator control panel: bottom 52% on mobile/portrait, right column on desktop */}
        <div className="flex h-[52%] w-full min-h-0 flex-col border-t-4 border-ink bg-paper lg:h-full lg:w-[440px] lg:shrink-0 lg:border-t-0 lg:border-l-4 xl:w-[480px]">
          {/* Always visible build summary & Reset View */}
          <div className="flex shrink-0 flex-col gap-1 border-b-4 border-ink bg-story-1 px-3 py-1.5 sm:gap-2 sm:px-5 sm:py-3">
            <div className="min-w-0">
              <p className="font-display text-lg leading-tight font-black tracking-tight uppercase sm:text-2xl">
                {buildName}
              </p>
              <p className="mt-0.5 text-[11px] leading-snug font-bold tracking-wide uppercase sm:text-xs">
                {activeStrapColor.label} · {activeStrapMat.label} ·{" "}
                {activeFace.label}
              </p>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span
                aria-label={`Total price ${totalPrice} dollars`}
                className="border-[3px] border-ink bg-paper px-2.5 py-1 font-display text-lg leading-none font-black tabular-nums shadow-[3px_3px_0_#0a0a0a] sm:text-xl"
              >
                ${totalPrice}
              </span>
              <button
                type="button"
                onClick={resetView}
                className="cursor-pointer border-[3px] border-ink bg-hero px-2.5 py-1 font-display text-sm leading-none font-black tracking-wide text-ink uppercase shadow-[3px_3px_0_#0a0a0a] transition-transform active:translate-x-[2px] active:translate-y-[2px] active:shadow-none focus-visible:outline-4 focus-visible:outline-ink focus-visible:outline-offset-2 sm:px-3 sm:py-1.5 sm:text-base"
              >
                Reset View
              </button>
            </div>
          </div>

          {/* Category tabs */}
          <div
            role="tablist"
            aria-label="Watch customization categories"
            className="grid shrink-0 grid-cols-4 border-b-4 border-ink bg-paper"
          >
            {TABS.map((tab, idx) => {
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`${baseId}-tab-${tab.id}`}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  aria-controls={`${baseId}-panel-${tab.id}`}
                  onClick={() => setActiveTab(tab.id)}
                  onKeyDown={(e) => handleTabKeyDown(e, idx)}
                  className={`cursor-pointer border-r-[3px] border-ink py-2 font-display text-sm font-black tracking-wider uppercase last:border-r-0 focus-visible:outline-4 focus-visible:outline-ink focus-visible:-outline-offset-4 sm:py-3 sm:text-lg ${
                    isSelected
                      ? "bg-ink text-paper"
                      : "bg-paper text-ink hover:bg-story-2"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Active option group — scrolls internally only if screen is very short */}
          <div className="min-h-0 flex-1 overflow-y-auto p-3 sm:p-5">
            {activeTab === "case" && (
              <div
                id={`${baseId}-panel-case`}
                role="tabpanel"
                aria-labelledby={`${baseId}-tab-case`}
              >
                <fieldset>
                  <legend className="sr-only">Case finish</legend>
                  <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                    {CASE_FINISHES.map((option) => {
                      const inputId = `${baseId}-case-${option.id}`;
                      return (
                        <div key={option.id}>
                          <input
                            id={inputId}
                            type="radio"
                            name={`${baseId}-case-finish`}
                            value={option.id}
                            checked={caseFinish === option.id}
                            onChange={() => setCaseFinish(option.id)}
                            className="peer sr-only"
                          />
                          <label
                            htmlFor={inputId}
                            className="flex cursor-pointer items-center gap-2.5 border-[3px] border-ink bg-paper p-2 shadow-[3px_3px_0_#0a0a0a] transition-transform peer-checked:translate-x-[2px] peer-checked:translate-y-[2px] peer-checked:bg-ink peer-checked:text-paper peer-checked:shadow-none peer-focus-visible:outline-4 peer-focus-visible:outline-ink peer-focus-visible:outline-offset-2 sm:p-3"
                          >
                            <span
                              aria-hidden="true"
                              style={{ backgroundColor: option.swatch }}
                              className="h-7 w-7 shrink-0 border-[3px] border-ink sm:h-9 sm:w-9"
                            />
                            <span className="min-w-0 flex-1">
                              <span className="block truncate font-display text-sm leading-tight font-black uppercase sm:text-base">
                                {option.label}
                              </span>
                              <span className="block text-[11px] font-bold opacity-80">
                                {option.priceDelta === 0
                                  ? "Included"
                                  : `+$${option.priceDelta}`}
                              </span>
                            </span>
                          </label>
                        </div>
                      );
                    })}
                  </div>
                </fieldset>
              </div>
            )}

            {activeTab === "strap" && (
              <div
                id={`${baseId}-panel-strap`}
                role="tabpanel"
                aria-labelledby={`${baseId}-tab-strap`}
              >
                <fieldset>
                  <legend className="sr-only">Strap color</legend>
                  <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                    {STRAP_COLORS.map((option) => {
                      const inputId = `${baseId}-strap-${option.id}`;
                      return (
                        <div key={option.id}>
                          <input
                            id={inputId}
                            type="radio"
                            name={`${baseId}-strap-color`}
                            value={option.id}
                            checked={strapColor === option.id}
                            onChange={() => setStrapColor(option.id)}
                            className="peer sr-only"
                          />
                          <label
                            htmlFor={inputId}
                            className="flex cursor-pointer items-center gap-2.5 border-[3px] border-ink bg-paper p-2 shadow-[3px_3px_0_#0a0a0a] transition-transform peer-checked:translate-x-[2px] peer-checked:translate-y-[2px] peer-checked:bg-ink peer-checked:text-paper peer-checked:shadow-none peer-focus-visible:outline-4 peer-focus-visible:outline-ink peer-focus-visible:outline-offset-2 sm:p-3"
                          >
                            <span
                              aria-hidden="true"
                              style={{ backgroundColor: option.swatch }}
                              className="h-7 w-7 shrink-0 border-[3px] border-ink sm:h-9 sm:w-9"
                            />
                            <span className="min-w-0 flex-1">
                              <span className="block truncate font-display text-sm leading-tight font-black uppercase sm:text-base">
                                {option.label}
                              </span>
                              <span className="block text-[11px] font-bold opacity-80">
                                {option.priceDelta === 0
                                  ? "Included"
                                  : `+$${option.priceDelta}`}
                              </span>
                            </span>
                          </label>
                        </div>
                      );
                    })}
                  </div>
                </fieldset>
              </div>
            )}

            {activeTab === "material" && (
              <div
                id={`${baseId}-panel-material`}
                role="tabpanel"
                aria-labelledby={`${baseId}-tab-material`}
              >
                <fieldset>
                  <legend className="sr-only">Strap material</legend>
                  <div className="grid grid-cols-1 gap-2.5 sm:gap-3">
                    {STRAP_MATERIALS.map((option) => {
                      const inputId = `${baseId}-material-${option.id}`;
                      return (
                        <div key={option.id}>
                          <input
                            id={inputId}
                            type="radio"
                            name={`${baseId}-strap-material`}
                            value={option.id}
                            checked={strapMaterial === option.id}
                            onChange={() => setStrapMaterial(option.id)}
                            className="peer sr-only"
                          />
                          <label
                            htmlFor={inputId}
                            className="flex cursor-pointer items-center justify-between gap-3 border-[3px] border-ink bg-paper px-3 py-2.5 shadow-[3px_3px_0_#0a0a0a] transition-transform peer-checked:translate-x-[2px] peer-checked:translate-y-[2px] peer-checked:bg-ink peer-checked:text-paper peer-checked:shadow-none peer-focus-visible:outline-4 peer-focus-visible:outline-ink peer-focus-visible:outline-offset-2 sm:px-4 sm:py-3.5"
                          >
                            <span className="font-display text-base font-black tracking-wide uppercase sm:text-xl">
                              {option.label}
                            </span>
                            <span className="border-2 border-ink bg-story-3 px-2 py-0.5 text-xs font-extrabold text-ink uppercase">
                              {option.priceDelta === 0
                                ? "Included"
                                : `+$${option.priceDelta}`}
                            </span>
                          </label>
                        </div>
                      );
                    })}
                  </div>
                </fieldset>
              </div>
            )}

            {activeTab === "face" && (
              <div
                id={`${baseId}-panel-face`}
                role="tabpanel"
                aria-labelledby={`${baseId}-tab-face`}
              >
                <fieldset>
                  <legend className="sr-only">Watch face</legend>
                  <div className="grid grid-cols-1 gap-2.5 sm:gap-3">
                    {WATCH_FACES.map((option) => {
                      const inputId = `${baseId}-face-${option.id}`;
                      return (
                        <div key={option.id}>
                          <input
                            id={inputId}
                            type="radio"
                            name={`${baseId}-watch-face`}
                            value={option.id}
                            checked={watchFace === option.id}
                            onChange={() => setWatchFace(option.id)}
                            className="peer sr-only"
                          />
                          <label
                            htmlFor={inputId}
                            className="flex cursor-pointer items-center justify-between gap-3 border-[3px] border-ink bg-paper px-3 py-2.5 shadow-[3px_3px_0_#0a0a0a] transition-transform peer-checked:translate-x-[2px] peer-checked:translate-y-[2px] peer-checked:bg-ink peer-checked:text-paper peer-checked:shadow-none peer-focus-visible:outline-4 peer-focus-visible:outline-ink peer-focus-visible:outline-offset-2 sm:px-4 sm:py-3.5"
                          >
                            <span className="flex items-center gap-3">
                              <span
                                aria-hidden="true"
                                style={{ backgroundColor: option.previewBg }}
                                className="flex h-7 w-7 shrink-0 items-center justify-center border-[3px] border-ink sm:h-9 sm:w-9"
                              >
                                <span
                                  style={{
                                    backgroundColor: option.previewAccent,
                                  }}
                                  className="h-3 w-3"
                                />
                              </span>
                              <span className="font-display text-base font-black tracking-wide uppercase sm:text-xl">
                                {option.label}
                              </span>
                            </span>
                            <span className="border-2 border-ink bg-exploded px-2 py-0.5 text-xs font-extrabold text-ink uppercase">
                              {option.priceDelta === 0
                                ? "Included"
                                : `+$${option.priceDelta}`}
                            </span>
                          </label>
                        </div>
                      );
                    })}
                  </div>
                </fieldset>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
