import type { ExplodedLabelId, StagePose } from "@/lib/config";

export interface LabelEndpoint {
  x: number;
  y: number;
}

export interface ExplodedDomHandles {
  overlayEl: HTMLElement | null;
  lineEls: Partial<Record<ExplodedLabelId, SVGLineElement | null>>;
  dotEls: Partial<Record<ExplodedLabelId, SVGCircleElement | null>>;
  endpoints: Partial<Record<ExplodedLabelId, LabelEndpoint>>;
  overlayLeft: number;
  overlayTop: number;
}

export interface ScrollStoryState {
  targetProgress: number;
  targetExploded: number;
  specsScrollWorldY: number;
  activeIndex: number;
  isDesktop: boolean;
  featuresPose: StagePose | null;
  configuratorPose: StagePose | null;
  specsPose: StagePose | null;
  footerPose: StagePose | null;
  explodedOverlay: ExplodedDomHandles;
}

export const scrollStoryRef: { current: ScrollStoryState } = {
  current: {
    targetProgress: 0,
    targetExploded: 0,
    specsScrollWorldY: 0,
    activeIndex: 0,
    isDesktop: true,
    featuresPose: null,
    configuratorPose: null,
    specsPose: null,
    footerPose: null,
    explodedOverlay: {
      overlayEl: null,
      lineEls: {},
      dotEls: {},
      endpoints: {},
      overlayLeft: 0,
      overlayTop: 0,
    },
  },
};
