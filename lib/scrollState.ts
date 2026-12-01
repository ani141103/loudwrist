import type { StagePose } from "@/lib/config";

export interface ScrollStoryState {
  targetProgress: number;
  activeIndex: number;
  isDesktop: boolean;
  configuratorPose: StagePose | null;
  footerPose: StagePose | null;
}

export const scrollStoryRef: { current: ScrollStoryState } = {
  current: {
    targetProgress: 0,
    activeIndex: 0,
    isDesktop: true,
    configuratorPose: null,
    footerPose: null,
  },
};
