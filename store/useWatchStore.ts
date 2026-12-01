import { create } from "zustand";
import type {
  CaseFinishId,
  StageRect,
  StrapColorId,
  StrapMaterialId,
  WatchFaceId,
} from "@/lib/config";

interface WatchStoreState {
  caseFinish: CaseFinishId;
  strapColor: StrapColorId;
  strapMaterial: StrapMaterialId;
  watchFace: WatchFaceId;
  stageRect: StageRect | null;
  dragYaw: number;
  setCaseFinish: (caseFinish: CaseFinishId) => void;
  setStrapColor: (strapColor: StrapColorId) => void;
  setStrapMaterial: (strapMaterial: StrapMaterialId) => void;
  setWatchFace: (watchFace: WatchFaceId) => void;
  setStageRect: (stageRect: StageRect | null) => void;
  addDragYaw: (deltaYaw: number) => void;
  resetView: () => void;
}

export const useWatchStore = create<WatchStoreState>((set) => ({
  caseFinish: "gunmetal",
  strapColor: "charcoal",
  strapMaterial: "silicone",
  watchFace: "chrono",
  stageRect: null,
  dragYaw: 0,
  setCaseFinish: (caseFinish) => set({ caseFinish }),
  setStrapColor: (strapColor) => set({ strapColor }),
  setStrapMaterial: (strapMaterial) => set({ strapMaterial }),
  setWatchFace: (watchFace) => set({ watchFace }),
  setStageRect: (stageRect) => set({ stageRect }),
  addDragYaw: (deltaYaw) =>
    set((state) => ({
      dragYaw: state.dragYaw + deltaYaw,
    })),
  resetView: () => set({ dragYaw: 0 }),
}));
