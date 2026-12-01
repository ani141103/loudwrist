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
