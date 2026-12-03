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
  battery: { position: [0, 0, -0.055] },
  chip: { position: [0, 0, -0.145] },
  screen: { position: [0, 0, 0.135] },
  glass: { position: [0, 0, 0.214] },
  crown: { position: [0.92, 0.28, 0] },
  sideButton: { position: [0.875, -0.34, 0] },
  strapTop: { position: [0, 0.98, 0] },
  strapBottom: { position: [0, -0.98, 0] },
};

export const EXPLODED_ROTATION: {
  desktop: [number, number, number];
  mobile: [number, number, number];
} = {
  desktop: [-0.28, -0.72, 0.05],
  mobile: [-0.28, -0.72, 0.05],
};

export const EXPLODED_PART_OFFSETS: {
  desktop: Record<WatchPartName, [number, number, number]>;
  mobile: Record<WatchPartName, [number, number, number]>;
} = {
  desktop: {
    glass: [0, 0, 1.3],
    screen: [0, 0, 0.72],
    caseBody: [0, 0, 0],
    battery: [0, 0, -0.68],
    chip: [0, 0, -1.26],
    backPlate: [0, 0, -1.86],
    crown: [0.55, 0, 0],
    sideButton: [0.55, 0, 0],
    strapTop: [0, 0.62, 0],
    strapBottom: [0, -0.62, 0],
  },
  mobile: {
    glass: [0, 0, 1.05],
    screen: [0, 0, 0.58],
    caseBody: [0, 0, 0],
    battery: [0, 0, -0.56],
    chip: [0, 0, -1.04],
    backPlate: [0, 0, -1.54],
    crown: [0.42, 0, 0],
    sideButton: [0.42, 0, 0],
    strapTop: [0, 0.46, 0],
    strapBottom: [0, -0.46, 0],
  },
};

export const EXPLODED_LABELS = [
  { id: "glass", label: "Glass", part: WATCH_PARTS.glass, mobile: true },
  { id: "screen", label: "Screen", part: WATCH_PARTS.screen, mobile: true },
  { id: "caseBody", label: "Case", part: WATCH_PARTS.caseBody, mobile: false },
  { id: "battery", label: "Battery", part: WATCH_PARTS.battery, mobile: true },
  { id: "chip", label: "Chip", part: WATCH_PARTS.chip, mobile: true },
  {
    id: "backPlate",
    label: "Back plate",
    part: WATCH_PARTS.backPlate,
    mobile: true,
  },
  { id: "crown", label: "Crown", part: WATCH_PARTS.crown, mobile: false },
  {
    id: "strapTop",
    label: "Strap",
    part: WATCH_PARTS.strapTop,
    mobile: false,
  },
] as const;

export type ExplodedLabelId = (typeof EXPLODED_LABELS)[number]["id"];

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

export const SECTION_IDS = [
  "hero",
  "story-1",
  "story-2",
  "story-3",
  "features",
  "exploded",
  "configurator",
  "specs",
  "footer",
] as const;

export type SectionId = (typeof SECTION_IDS)[number];

const SECTION_INDEX_BY_ID = SECTION_IDS.reduce(
  (acc, id, index) => {
    acc[id] = index;
    return acc;
  },
  {} as Record<SectionId, number>,
);

export function getSectionIndex(id: SectionId): number {
  return SECTION_INDEX_BY_ID[id];
}

export const EXPLODED_SECTION_HEIGHT_SVH = 400;

export interface WatchPose {
  position: [number, number, number];
  rotation: [number, number, number];
  scale: number;
  camera: {
    position: [number, number, number];
    fov: number;
  };
}

export const SECTION_POSES: Record<
  SectionId,
  { desktop: WatchPose; mobile: WatchPose }
> = {
  hero: {
    desktop: {
      position: [1.15, 0.02, 0],
      rotation: [0.16, -0.45, 0.06],
      scale: 0.9,
      camera: { position: [0, 0.05, 6.2], fov: 36 },
    },
    mobile: {
      position: [0, 1.48, 0],
      rotation: [0.16, -0.45, 0.06],
      scale: 0.56,
      camera: { position: [0, 0.05, 8.2], fov: 38 },
    },
  },
  "story-1": {
    desktop: {
      position: [-0.95, 0.04, 0],
      rotation: [0.04, 0.16, 0],
      scale: 1.08,
      camera: { position: [0, 0.05, 4.7], fov: 34 },
    },
    mobile: {
      position: [0, 1.12, 0],
      rotation: [0.04, 0.16, 0],
      scale: 0.76,
      camera: { position: [0, 0.05, 6.4], fov: 36 },
    },
  },
  "story-2": {
    desktop: {
      position: [1.05, 0.04, 0],
      rotation: [0.06, -1.32, 0.03],
      scale: 1.05,
      camera: { position: [0, 0.05, 5.0], fov: 35 },
    },
    mobile: {
      position: [0, 1.15, 0],
      rotation: [0.06, -1.32, 0.03],
      scale: 0.72,
      camera: { position: [0, 0.05, 7.0], fov: 37 },
    },
  },
  "story-3": {
    desktop: {
      position: [-1.0, -0.25, 0],
      rotation: [0.58, -0.52, 0.14],
      scale: 1.02,
      camera: { position: [0, 0.05, 5.2], fov: 35 },
    },
    mobile: {
      position: [0, 0.95, 0],
      rotation: [0.58, -0.52, 0.14],
      scale: 0.72,
      camera: { position: [0, 0.05, 7.2], fov: 37 },
    },
  },
  features: {
    desktop: {
      position: [1.55, -0.02, 0],
      rotation: [0.18, -0.58, 0.06],
      scale: 0.72,
      camera: { position: [0, 0.05, 6.2], fov: 36 },
    },
    mobile: {
      position: [0, 1.65, 0],
      rotation: [0.18, -0.58, 0.06],
      scale: 0.42,
      camera: { position: [0, 0.05, 8.2], fov: 38 },
    },
  },
  exploded: {
    desktop: {
      position: [0, -0.05, 0],
      rotation: [0, 0, 0],
      scale: 0.64,
      camera: { position: [0, 0.05, 6.8], fov: 36 },
    },
    mobile: {
      position: [-0.04, 0.04, 0],
      rotation: [0, 0, 0],
      scale: 0.66,
      camera: { position: [0, 0.05, 8.6], fov: 38 },
    },
  },
  configurator: {
    desktop: {
      position: [-1.1, 0, 0],
      rotation: [0.16, -0.45, 0.06],
      scale: 0.9,
      camera: { position: [0, 0.05, 6.2], fov: 36 },
    },
    mobile: {
      position: [0, 1.5, 0],
      rotation: [0.16, -0.45, 0.06],
      scale: 0.6,
      camera: { position: [0, 0.05, 8.2], fov: 38 },
    },
  },
  specs: {
    desktop: {
      position: [-1.55, 0, 0],
      rotation: [0.06, -1.42, 0.04],
      scale: 0.78,
      camera: { position: [0, 0.05, 6.2], fov: 36 },
    },
    mobile: {
      position: [0, 1.62, 0],
      rotation: [0.06, -1.42, 0.04],
      scale: 0.38,
      camera: { position: [0, 0.05, 8.2], fov: 38 },
    },
  },
  footer: {
    desktop: {
      position: [-1.88, 0.05, 0],
      rotation: [0.22, -0.65, 0.1],
      scale: 0.42,
      camera: { position: [0, 0.05, 6.2], fov: 36 },
    },
    mobile: {
      position: [0, 1.72, 0],
      rotation: [0.22, -0.65, 0.1],
      scale: 0.36,
      camera: { position: [0, 0.05, 8.2], fov: 38 },
    },
  },
};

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

export const WATCH_PART_COUNT = Object.keys(WATCH_PARTS).length;

export const FEATURE_CARDS = [
  {
    id: "loud-display",
    title: "LOUD DISPLAY",
    body: "Big type, big color. Your time reads from across the street.",
    badge: null,
    badgeBg: null,
    tiltClass: "",
  },
  {
    id: "tough-frame",
    title: "TOUGH FRAME",
    body: "A chunky rounded-square case in five finishes.",
    badge: `${CASE_FINISHES.length} FINISHES`,
    badgeBg: "bg-hero",
    tiltClass: "-rotate-2",
  },
  {
    id: "strap-swap",
    title: "STRAP SWAP",
    body: "Six colors, three materials. Change the whole mood.",
    badge: `${STRAP_COLORS.length} COLORWAYS`,
    badgeBg: "bg-story-1",
    tiltClass: "rotate-2",
  },
  {
    id: "crown-button",
    title: "CROWN + BUTTON",
    body: "One crown, one action button. Easy to find without looking.",
    badge: null,
    badgeBg: null,
    tiltClass: "",
  },
  {
    id: "three-faces",
    title: "THREE FACES",
    body: "Chrono, Volt Matrix and Mono Spec.",
    badge: `${WATCH_FACES.length} FACES`,
    badgeBg: "bg-story-3",
    tiltClass: "-rotate-2",
  },
  {
    id: "layered-build",
    title: "LAYERED BUILD",
    body: "Ten parts stacked from crystal to backplate.",
    badge: `${WATCH_PART_COUNT} PARTS`,
    badgeBg: "bg-exploded",
    tiltClass: "rotate-2",
  },
] as const;

export const SPEC_ROWS = [
  { label: "Case", value: "rounded square, 44 mm" },
  { label: "Thickness", value: "11 mm" },
  { label: "Weight", value: "48 g" },
  { label: "Display", value: "1.9 in square, always readable" },
  { label: "Battery", value: "up to 5 days" },
  { label: "Water resistance", value: "5 ATM" },
  { label: "Connectivity", value: "Bluetooth 5.3" },
  { label: "Finishes", value: `${CASE_FINISHES.length} finishes` },
  {
    label: "Straps",
    value: `${STRAP_COLORS.length} colors, ${STRAP_MATERIALS.length} materials`,
  },
  { label: "Faces", value: `${WATCH_FACES.length} faces` },
  { label: "Starting price", value: `$${BASE_WATCH_PRICE}` },
] as const;

export type BackdropVariant = "soft" | "hybrid" | "off";

export const BACKDROP_VARIANT: BackdropVariant = "hybrid";
export const HERO_BACKDROP_VARIANT: BackdropVariant = BACKDROP_VARIANT;

export type BlobToken =
  | "hero"
  | "story-1"
  | "paper"
  | "story-3"
  | "exploded"
  | "configurator"
  | "cobalt"
  | "crimson";

export interface BackdropBlobConfig {
  token: BlobToken;
  drift: "a" | "b" | "c";
  opacityClass?: string;
  className: string;
}

export interface SectionBadgeConfig {
  kind: "spin" | "sticker";
  text: string;
  bgClass: string;
  positionClass: string;
  tiltClass?: string;
}

export interface SectionBackdropConfig {
  baseClass: string;
  isDark?: boolean;
  stageBounded?: "exploded" | "configurator-stage";
  blobs: readonly BackdropBlobConfig[];
  badge: SectionBadgeConfig;
}

export const SECTION_BACKDROPS: Record<SectionId, SectionBackdropConfig> = {
  hero: {
    baseClass: "bg-hero",
    blobs: [
      {
        token: "exploded",
        drift: "a",
        className:
          "-top-[10%] -right-[14%] w-[112vw] max-w-[780px] lg:-top-[6%] lg:right-[2%] lg:w-[54vw]",
      },
      {
        token: "configurator",
        drift: "b",
        className:
          "top-[14%] left-[8%] w-[98vw] max-w-[680px] lg:-bottom-[14%] lg:top-auto lg:left-auto lg:right-[14%] lg:w-[48vw]",
      },
      {
        token: "story-1",
        drift: "c",
        className:
          "-top-[8%] -left-[6%] w-[86vw] max-w-[580px] lg:left-[38%] lg:top-[22%] lg:w-[40vw]",
      },
    ],
    badge: {
      kind: "spin",
      text: "DROP 01 · FICTIONAL CONCEPT · ",
      bgClass: "bg-story-1",
      positionClass:
        "top-3 right-3 size-[72px] hidden [@media(min-width:380px)_and_(min-height:700px)]:block lg:block lg:size-20 xl:top-[7%] xl:right-[3%] xl:size-32",
    },
  },
  "story-1": {
    baseClass: "bg-story-1",
    blobs: [
      {
        token: "story-3",
        drift: "a",
        className:
          "-top-[12%] -left-[16%] w-[96vw] max-w-[680px] lg:top-[6%] lg:left-[6%] lg:w-[48vw]",
      },
      {
        token: "exploded",
        drift: "b",
        className:
          "top-[16%] -right-[12%] w-[88vw] max-w-[600px] lg:bottom-[4%] lg:top-auto lg:right-[18%] lg:w-[42vw]",
      },
      {
        token: "paper",
        drift: "c",
        className:
          "bottom-[10%] left-[6%] w-[84vw] max-w-[560px] lg:top-[18%] lg:left-[24%] lg:w-[38vw]",
      },
    ],
    badge: {
      kind: "spin",
      text: "01 / SCREEN · LW-01 · ",
      bgClass: "bg-hero",
      positionClass: "hidden lg:block lg:top-6 lg:right-14 lg:size-24 xl:size-28",
    },
  },
  "story-2": {
    baseClass: "bg-story-2",
    blobs: [
      {
        token: "hero",
        drift: "b",
        opacityClass: "opacity-[0.5]",
        className:
          "-top-[6%] left-1/2 -translate-x-1/2 w-[90vw] max-w-[600px] lg:top-[8%] lg:left-auto lg:right-[6%] lg:translate-x-0 lg:w-[44vw]",
      },
      {
        token: "exploded",
        drift: "a",
        opacityClass: "opacity-[0.82]",
        className:
          "top-[14%] -right-[14%] w-[82vw] max-w-[540px] lg:bottom-[4%] lg:top-auto lg:right-[24%] lg:w-[38vw]",
      },
    ],
    badge: {
      kind: "spin",
      text: "02 / CROWN · LW-01 · ",
      bgClass: "bg-story-1",
      positionClass: "hidden lg:block lg:top-6 lg:left-14 lg:size-24 xl:size-28",
    },
  },
  "story-3": {
    baseClass: "bg-story-3",
    blobs: [
      {
        token: "cobalt",
        drift: "b",
        opacityClass: "opacity-[0.48]",
        className:
          "-bottom-[14%] -right-[16%] w-[86vw] max-w-[580px] lg:-top-[14%] lg:-right-[12%] lg:bottom-auto lg:w-[40vw]",
      },
      {
        token: "paper",
        drift: "a",
        opacityClass: "opacity-[0.88]",
        className:
          "-top-[6%] left-1/2 -translate-x-1/2 w-[88vw] max-w-[600px] lg:top-[10%] lg:left-[2%] lg:translate-x-0 lg:w-[46vw]",
      },
    ],
    badge: {
      kind: "sticker",
      text: "03 / STRAP",
      bgClass: "bg-paper",
      tiltClass: "-rotate-3",
      positionClass: "hidden lg:inline-block lg:top-8 lg:right-14",
    },
  },
  features: {
    baseClass: "bg-configurator",
    blobs: [
      {
        token: "crimson",
        drift: "c",
        opacityClass: "opacity-[0.34]",
        className:
          "-bottom-[16%] -left-[16%] w-[82vw] max-w-[540px] lg:-bottom-[16%] lg:-left-[12%] lg:w-[38vw]",
      },
      {
        token: "hero",
        drift: "a",
        opacityClass: "opacity-[0.56]",
        className:
          "-top-[8%] left-1/2 -translate-x-1/2 w-[88vw] max-w-[600px] lg:top-[12%] lg:left-auto lg:right-[4%] lg:translate-x-0 lg:w-[44vw]",
      },
      {
        token: "paper",
        drift: "b",
        opacityClass: "opacity-[0.85]",
        className:
          "top-[4%] right-[10%] w-[52vw] max-w-[340px] lg:bottom-[14%] lg:top-auto lg:right-[16%] lg:w-[26vw]",
      },
    ],
    badge: {
      kind: "sticker",
      text: `${WATCH_PART_COUNT} PARTS`,
      bgClass: "bg-exploded",
      tiltClass: "rotate-2",
      positionClass: "hidden lg:inline-block lg:top-[7%] lg:right-[4%]",
    },
  },
  exploded: {
    baseClass: "bg-exploded",
    stageBounded: "exploded",
    blobs: [
      {
        token: "hero",
        drift: "a",
        className:
          "-top-[14%] -left-[18%] w-[76vw] max-w-[520px] lg:-top-[16%] lg:-left-[10%] lg:w-[38vw]",
      },
      {
        token: "configurator",
        drift: "b",
        className:
          "-bottom-[16%] -right-[18%] w-[76vw] max-w-[520px] lg:-bottom-[16%] lg:-right-[8%] lg:w-[38vw]",
      },
    ],
    badge: {
      kind: "sticker",
      text: "THE BUILD",
      bgClass: "bg-story-1",
      tiltClass: "-rotate-2",
      positionClass: "hidden lg:inline-block lg:top-6 lg:left-[380px] xl:left-[440px]",
    },
  },
  configurator: {
    baseClass: "bg-configurator",
    stageBounded: "configurator-stage",
    blobs: [
      {
        token: "crimson",
        drift: "c",
        opacityClass: "opacity-[0.34]",
        className:
          "-top-[16%] -left-[14%] w-[78vw] max-w-[520px] lg:-top-[16%] lg:-left-[10%] lg:w-[36vw]",
      },
      {
        token: "hero",
        drift: "a",
        opacityClass: "opacity-[0.56]",
        className:
          "top-[6%] left-1/2 -translate-x-1/2 w-[86vw] max-w-[560px] lg:top-[14%] lg:left-[12%] lg:translate-x-0 lg:w-[42vw]",
      },
      {
        token: "paper",
        drift: "b",
        opacityClass: "opacity-[0.85]",
        className:
          "bottom-[6%] right-[8%] w-[48vw] max-w-[320px] lg:bottom-[16%] lg:left-[38%] lg:right-auto lg:w-[24vw]",
      },
    ],
    badge: {
      kind: "sticker",
      text: "YOUR BUILD",
      bgClass: "bg-exploded",
      tiltClass: "-rotate-2",
      positionClass: "hidden lg:inline-block lg:top-5 lg:left-5",
    },
  },
  specs: {
    baseClass: "bg-story-3",
    blobs: [
      {
        token: "cobalt",
        drift: "b",
        opacityClass: "opacity-[0.38]",
        className:
          "-bottom-[16%] -right-[16%] w-[84vw] max-w-[560px] lg:-bottom-[18%] lg:-right-[10%] lg:w-[38vw]",
      },
      {
        token: "paper",
        drift: "a",
        opacityClass: "opacity-[0.88]",
        className:
          "-top-[10%] left-1/2 -translate-x-1/2 w-[86vw] max-w-[560px] lg:top-[14%] lg:-left-[4%] lg:translate-x-0 lg:w-[42vw]",
      },
    ],
    badge: {
      kind: "sticker",
      text: "SPEC SHEET",
      bgClass: "bg-story-1",
      tiltClass: "-rotate-3",
      positionClass: "hidden lg:inline-block lg:top-5 lg:left-5",
    },
  },
  footer: {
    baseClass: "bg-footer",
    isDark: true,
    blobs: [
      {
        token: "hero",
        drift: "a",
        className:
          "-top-[14%] -right-[18%] w-[84vw] max-w-[560px] lg:-top-[10%] lg:-right-[6%] lg:w-[42vw]",
      },
      {
        token: "configurator",
        drift: "b",
        className:
          "-bottom-[16%] -right-[14%] w-[82vw] max-w-[540px] lg:-bottom-[16%] lg:right-[14%] lg:w-[38vw]",
      },
    ],
    badge: {
      kind: "sticker",
      text: "FICTIONAL CONCEPT",
      bgClass: "bg-exploded",
      tiltClass: "rotate-2",
      positionClass: "hidden lg:inline-block lg:top-8 lg:right-8",
    },
  },
};

export interface StagePoseBounds {
  width: number;
  height: number;
  offsetX?: number;
  offsetY?: number;
}

export const MOBILE_STAGE_BOUNDS: Partial<Record<SectionId, StagePoseBounds>> = {
  hero: { width: 2.05, height: 3.18, offsetX: 0.02, offsetY: -0.26 },
  "story-1": { width: 2.05, height: 3.12, offsetX: 0.03, offsetY: -0.26 },
  "story-2": { width: 1.95, height: 3.12, offsetX: -0.44, offsetY: -0.3 },
  "story-3": { width: 2.25, height: 2.98, offsetX: -0.18, offsetY: -0.5 },
  features: { width: 2.05, height: 3.22, offsetX: -0.04, offsetY: -0.33 },
  exploded: { width: 2.42, height: 4.05, offsetX: -0.01, offsetY: 0 },
  configurator: { width: 2.18, height: 3.38, offsetX: 0.02, offsetY: -0.44 },
  specs: { width: 1.85, height: 3.22, offsetX: -0.42, offsetY: -0.12 },
  footer: { width: 2.0, height: 3.24, offsetX: -0.12, offsetY: -0.34 },
};

function getCaseFinishOption(id: CaseFinishId) {
  return CASE_FINISHES.find((item) => item.id === id) ?? CASE_FINISHES[0];
}

function getStrapColorOption(id: StrapColorId) {
  return STRAP_COLORS.find((item) => item.id === id) ?? STRAP_COLORS[0];
}

function createHeroPreset(
  id: string,
  caseFinish: CaseFinishId,
  strapColor: StrapColorId,
  isDefault = false,
) {
  const finish = getCaseFinishOption(caseFinish);
  const strap = getStrapColorOption(strapColor);
  return {
    id,
    caseFinish,
    strapColor,
    isDefault,
    caseSwatch: finish.swatch,
    strapSwatch: strap.swatch,
    ariaLabel: `${isDefault ? "Default — " : ""}${finish.label} case, ${strap.label} strap`,
  };
}

export const HERO_COLOR_PRESETS = [
  createHeroPreset("default", "gunmetal", "charcoal", true),
  createHeroPreset("acid-volt", "acidLime", "volt"),
  createHeroPreset("matte-cobalt", "matteBlack", "cobalt"),
  createHeroPreset("chrome-crimson", "chrome", "crimson"),
  createHeroPreset("orange-chalk", "hotOrange", "chalk"),
] as const;

export const HERO_FLOATING_STICKERS = [
  {
    id: "finishes",
    text: `${CASE_FINISHES.length} FINISHES`,
    bgClass: "bg-story-1",
    positionClass:
      "top-4 left-3 lg:top-[8%] lg:left-[34%] xl:top-[13%] xl:left-[37%]",
    tiltClass: "-rotate-3",
    delayMs: 140,
    desktopOnly: false,
    shiftPx: 6,
    rotDeg: 2.5,
    hoverRotDeg: 2.5,
  },
  {
    id: "straps",
    text: `${STRAP_COLORS.length} STRAPS`,
    bgClass: "bg-paper",
    positionClass:
      "top-[148px] left-3 lg:top-auto lg:bottom-[9%] lg:left-[16%] xl:bottom-auto xl:top-[28%] xl:left-auto xl:right-[3%]",
    tiltClass: "rotate-3",
    delayMs: 260,
    desktopOnly: false,
    shiftPx: 10,
    rotDeg: -4.2,
    hoverRotDeg: -2.8,
  },
  {
    id: "faces",
    text: `${WATCH_FACES.length} FACES`,
    bgClass: "bg-exploded",
    positionClass:
      "lg:bottom-[8%] lg:right-[6%] xl:bottom-[14%] xl:right-[4%]",
    tiltClass: "-rotate-2",
    delayMs: 380,
    desktopOnly: true,
    shiftPx: 14,
    rotDeg: 5.8,
    hoverRotDeg: 2.6,
  },
] as const;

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

const WATCH_BOUNDS: StagePoseBounds = {
  width: 2.55,
  height: 3.85,
};

export function computeStagePose(
  stageRect: StageRect | null,
  viewportWidth: number,
  viewportHeight: number,
  isDesktop: boolean,
  padding = 0.86,
  maxScale = 1,
  bounds: StagePoseBounds = WATCH_BOUNDS,
  cameraOverride?: { position: [number, number, number]; fov: number },
): StagePose {
  if (
    !stageRect ||
    stageRect.width <= 0 ||
    stageRect.height <= 0 ||
    viewportWidth <= 0 ||
    viewportHeight <= 0
  ) {
    const fallback = isDesktop
      ? SECTION_POSES.configurator.desktop
      : SECTION_POSES.configurator.mobile;
    return {
      position: [...fallback.position],
      scale: Math.min(maxScale, fallback.scale),
    };
  }

  const aspect = viewportWidth / viewportHeight;
  const cameraPose =
    cameraOverride ?? (isDesktop ? CAMERA_POSES.desktop : CAMERA_POSES.mobile);
  const worldH =
    2 * cameraPose.position[2] * Math.tan((cameraPose.fov * Math.PI) / 360);
  const worldW = worldH * aspect;

  const centerX = stageRect.left + stageRect.width / 2;
  const centerY = stageRect.top + stageRect.height / 2;

  const stageWorldW = (stageRect.width / viewportWidth) * worldW;
  const stageWorldH = (stageRect.height / viewportHeight) * worldH;

  const rawScale = Math.min(
    maxScale,
    (stageWorldW * padding) / bounds.width,
    (stageWorldH * padding) / bounds.height,
  );
  const scale = Math.max(0.32, Math.min(maxScale, rawScale));

  const offsetX =
    (centerX / viewportWidth - 0.5) * worldW + (bounds.offsetX ?? 0) * scale;
  const offsetY =
    cameraPose.position[1] +
    (0.5 - centerY / viewportHeight) * worldH +
    (bounds.offsetY ?? 0) * scale;

  return {
    position: [offsetX, offsetY, 0],
    scale,
  };
}

export function computeConfiguratorStagePose(
  stageRect: StageRect | null,
  viewportWidth: number,
  viewportHeight: number,
  isDesktop?: boolean,
): StagePose {
  const desktop =
    isDesktop ??
    (typeof window !== "undefined"
      ? window.innerWidth >= 1024
      : viewportWidth >= 1024);

  return computeStagePose(stageRect, viewportWidth, viewportHeight, desktop);
}
