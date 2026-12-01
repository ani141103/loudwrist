export const WATCH_PARTS = {
  caseBody: "caseBody",
  screen: "screen",
  glass: "glass",
  crown: "crown",
  sideButton: "sideButton",
  strapTop: "strapTop",
  strapBottom: "strapBottom",
  backPlate: "backPlate",
  chip: "chip",
  battery: "battery",
} as const;

export type WatchPartName = (typeof WATCH_PARTS)[keyof typeof WATCH_PARTS];

export const WATCH_PART_POSES: Record<
  WatchPartName,
  { position: [number, number, number] }
> = {
  caseBody: { position: [0, 0, 0] },
  backPlate: { position: [0, 0, -0.222] },
  battery: { position: [0, 0, -0.135] },
  chip: { position: [0, 0, 0] },
  screen: { position: [0, 0, 0.135] },
  glass: { position: [0, 0, 0.214] },
  crown: { position: [0.92, 0.28, 0] },
  sideButton: { position: [0.875, -0.34, 0] },
  strapTop: { position: [0, 0.98, 0] },
  strapBottom: { position: [0, -0.98, 0] },
};

export const WATCH_DEFAULT_COLORS = {
  caseBody: "#3a404a",
  caseBezel: "#2c3139",
  backPlate: "#444b57",
  sensorRing: "#6b7382",
  sensorLens: "#111419",
  sensorAccent: "#00e5ff",
  chipBoard: "#173c2b",
  chipDie: "#2c3038",
  chipPins: "#d9a940",
  battery: "#ffe600",
  batteryTab: "#1b1d21",
  screenBacking: "#0a0a0a",
  glass: "#eef6ff",
  crown: "#4a515e",
  crownAccent: "#ff4d00",
  sideButton: "#444b57",
  strap: "#1a1c20",
  strapKeeper: "#22252b",
  buckle: "#5a6270",
  lugPin: "#a4acb8",
} as const;

export const CAMERA_POSES = {
  desktop: {
    position: [0, 0.05, 6.2] as [number, number, number],
    fov: 36,
  },
  mobile: {
    position: [0, 0.05, 8.2] as [number, number, number],
    fov: 38,
  },
} as const;

export const BASE_WATCH_PRICE = 290;

export const CASE_FINISHES = [
  {
    id: "gunmetal",
    label: "Dark Gunmetal",
    swatch: "#3a404a",
    bezel: "#2c3139",
    backPlate: "#444b57",
    crown: "#4a515e",
    crownAccent: "#ff4d00",
    sideButton: "#444b57",
    metalness: 0.52,
    roughness: 0.36,
    bumpType: "brushed" as const,
    bumpScale: 0.01,
    priceDelta: 0,
  },
  {
    id: "matteBlack",
    label: "Matte Black",
    swatch: "#181a1e",
    bezel: "#121317",
    backPlate: "#202328",
    crown: "#25282e",
    crownAccent: "#ff4d00",
    sideButton: "#22252b",
    metalness: 0.14,
    roughness: 0.76,
    bumpType: "matte" as const,
    bumpScale: 0.014,
    priceDelta: 20,
  },
  {
    id: "chrome",
    label: "Brushed Chrome",
    swatch: "#c8cfd8",
    bezel: "#a9b2be",
    backPlate: "#b8c0cc",
    crown: "#d4dbe4",
    crownAccent: "#0a0a0a",
    sideButton: "#c0c7d1",
    metalness: 0.92,
    roughness: 0.18,
    bumpType: "brushed" as const,
    bumpScale: 0.012,
    priceDelta: 40,
  },
  {
    id: "acidLime",
    label: "Acid Lime",
    swatch: "#b9e600",
    bezel: "#92b800",
    backPlate: "#2c3139",
    crown: "#25282e",
    crownAccent: "#d9ff00",
    sideButton: "#25282e",
    metalness: 0.24,
    roughness: 0.42,
    bumpType: "matte" as const,
    bumpScale: 0.012,
    priceDelta: 30,
  },
  {
    id: "hotOrange",
    label: "Hot Orange",
    swatch: "#ff4d00",
    bezel: "#cc3d00",
    backPlate: "#2c3139",
    crown: "#25282e",
    crownAccent: "#ff4d00",
    sideButton: "#25282e",
    metalness: 0.26,
    roughness: 0.38,
    bumpType: "matte" as const,
    bumpScale: 0.012,
    priceDelta: 30,
  },
] as const;

export type CaseFinishId = (typeof CASE_FINISHES)[number]["id"];

export const STRAP_COLORS = [
  {
    id: "charcoal",
    label: "Charcoal",
    swatch: "#1a1c20",
    keeper: "#22252b",
    priceDelta: 0,
  },
  {
    id: "volt",
    label: "Volt Lime",
    swatch: "#d9ff00",
    keeper: "#b8db00",
    priceDelta: 15,
  },
  {
    id: "signal",
    label: "Signal Orange",
    swatch: "#ff4d00",
    keeper: "#d64100",
    priceDelta: 15,
  },
  {
    id: "cobalt",
    label: "Cobalt",
    swatch: "#1652f0",
    keeper: "#103ec0",
    priceDelta: 15,
  },
  {
    id: "chalk",
    label: "Chalk",
    swatch: "#f4f1ea",
    keeper: "#dcd7cc",
    priceDelta: 15,
  },
  {
    id: "crimson",
    label: "Infra Red",
    swatch: "#e11d48",
    keeper: "#b81439",
    priceDelta: 15,
  },
] as const;

export type StrapColorId = (typeof STRAP_COLORS)[number]["id"];

export const STRAP_MATERIALS = [
  {
    id: "silicone",
    label: "Silicone",
    metalness: 0.04,
    roughness: 0.78,
    bumpScale: 0.008,
    priceDelta: 0,
  },
  {
    id: "woven",
    label: "Woven Nylon",
    metalness: 0.02,
    roughness: 0.94,
    bumpScale: 0.045,
    priceDelta: 25,
  },
  {
    id: "leather",
    label: "Pebbled Leather",
    metalness: 0.08,
    roughness: 0.52,
    bumpScale: 0.032,
    priceDelta: 45,
  },
] as const;

export type StrapMaterialId = (typeof STRAP_MATERIALS)[number]["id"];

export const WATCH_FACES = [
  {
    id: "chrono",
    label: "LW-01 Chrono",
    previewBg: "#0a0a0a",
    previewAccent: "#ff4d00",
    priceDelta: 0,
  },
  {
    id: "voltMatrix",
    label: "Volt Matrix",
    previewBg: "#0a0a0a",
    previewAccent: "#d9ff00",
    priceDelta: 10,
  },
  {
    id: "monoGrid",
    label: "Mono Spec",
    previewBg: "#f4f1ea",
    previewAccent: "#0a0a0a",
    priceDelta: 10,
  },
] as const;

export type WatchFaceId = (typeof WATCH_FACES)[number]["id"];

export interface StageRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface StagePose {
  position: [number, number, number];
  scale: number;
}

const WATCH_BOUNDS = {
  width: 2.55,
  height: 3.85,
};

export function computeConfiguratorStagePose(
  stageRect: StageRect | null,
  viewportWidth: number,
  viewportHeight: number,
): StagePose {
  if (
    !stageRect ||
    stageRect.width <= 0 ||
    stageRect.height <= 0 ||
    viewportWidth <= 0 ||
    viewportHeight <= 0
  ) {
    return { position: [0, 0, 0], scale: 1 };
  }

  const aspect = viewportWidth / viewportHeight;
  const cameraPose = aspect < 0.85 ? CAMERA_POSES.mobile : CAMERA_POSES.desktop;
  const worldH =
    2 * cameraPose.position[2] * Math.tan((cameraPose.fov * Math.PI) / 360);
  const worldW = worldH * aspect;

  const centerX = stageRect.left + stageRect.width / 2;
  const centerY = stageRect.top + stageRect.height / 2;

  const offsetX = (centerX / viewportWidth - 0.5) * worldW;
  const offsetY =
    cameraPose.position[1] + (0.5 - centerY / viewportHeight) * worldH;

  const stageWorldW = (stageRect.width / viewportWidth) * worldW;
  const stageWorldH = (stageRect.height / viewportHeight) * worldH;

  const padding = 0.86;
  const rawScale = Math.min(
    1,
    (stageWorldW * padding) / WATCH_BOUNDS.width,
    (stageWorldH * padding) / WATCH_BOUNDS.height,
  );
  const scale = Math.max(0.4, Math.min(1, rawScale));

  return {
    position: [offsetX, offsetY, 0],
    scale,
  };
}
