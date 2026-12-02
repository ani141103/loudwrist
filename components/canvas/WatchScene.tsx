"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { Environment, Lightformer } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  EXPLODED_LABELS,
  EXPLODED_PART_OFFSETS,
  EXPLODED_ROTATION,
  getSectionIndex,
  SECTION_IDS,
  SECTION_POSES,
  WATCH_PART_POSES,
  WATCH_PARTS,
  type ExplodedLabelId,
  type SectionId,
  type StagePose,
  type WatchPartName,
  type WatchPose,
} from "@/lib/config";
import { createSoftBlobShadowTexture } from "@/lib/proceduralTextures";
import { scrollStoryRef } from "@/lib/scrollState";
import { useWatchStore } from "@/store/useWatchStore";
import { WatchModel } from "./WatchModel";

function subscribeReducedMotion(callback: () => void) {
  const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  mediaQuery.addEventListener("change", callback);
  return () => mediaQuery.removeEventListener("change", callback);
}

function getReducedMotionSnapshot() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getReducedMotionServerSnapshot() {
  return false;
}

const UP_AXIS = new THREE.Vector3(0, 1, 0);
const HOLD_RATIO = 0.12;
const MAX_HERO_TILT_RAD = (6 * Math.PI) / 180;
const HERO_INDEX = getSectionIndex("hero");
const EXPLODED_INDEX = getSectionIndex("exploded");
const CONFIGURATOR_INDEX = getSectionIndex("configurator");
const SECTION_SHADOW_ALPHA: Record<SectionId, number> = {
  hero: 1,
  "story-1": 1,
  "story-2": 1,
  "story-3": 1,
  features: 0,
  exploded: 0,
  configurator: 1,
  specs: 0,
  footer: 0,
};
const SHADOW_MAX_OPACITY = 0.85;
const WATCH_PART_NAMES = Object.values(WATCH_PARTS) as WatchPartName[];

function holdEase(t: number): number {
  if (t <= HOLD_RATIO) return 0;
  if (t >= 1 - HOLD_RATIO) return 1;
  const u = (t - HOLD_RATIO) / (1 - 2 * HOLD_RATIO);
  return u * u * (3 - 2 * u);
}

function smoothstep01(edge0: number, edge1: number, x: number): number {
  const u = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return u * u * (3 - 2 * u);
}

interface StagePosesMap {
  isDesktop: boolean;
  mobilePoses: Partial<Record<SectionId, StagePose>>;
  featuresPose: StagePose | null;
  configuratorPose: StagePose | null;
  specsPose: StagePose | null;
  footerPose: StagePose | null;
}

function getStagePoseForIndex(
  index: number,
  stages: StagePosesMap,
): StagePose | null {
  const id = SECTION_IDS[index];
  if (!stages.isDesktop && stages.mobilePoses[id]) {
    return stages.mobilePoses[id] ?? null;
  }
  switch (id) {
    case "features":
      return stages.featuresPose;
    case "configurator":
      return stages.configuratorPose;
    case "specs":
      return stages.specsPose;
    case "footer":
      return stages.footerPose;
    default:
      return null;
  }
}

function getPosePositionX(
  index: number,
  base: WatchPose,
  stages: StagePosesMap,
): number {
  return getStagePoseForIndex(index, stages)?.position[0] ?? base.position[0];
}

function getPosePositionY(
  index: number,
  base: WatchPose,
  stages: StagePosesMap,
): number {
  return getStagePoseForIndex(index, stages)?.position[1] ?? base.position[1];
}

function getPosePositionZ(
  index: number,
  base: WatchPose,
  stages: StagePosesMap,
): number {
  return getStagePoseForIndex(index, stages)?.position[2] ?? base.position[2];
}

function getPoseScale(
  index: number,
  base: WatchPose,
  stages: StagePosesMap,
): number {
  return getStagePoseForIndex(index, stages)?.scale ?? base.scale;
}

function setAnchorLocalPoint(
  out: THREE.Vector3,
  id: ExplodedLabelId,
  isDesktop: boolean,
) {
  switch (id) {
    case "screen":
      out.set(0, -0.3, 0);
      break;
    case "caseBody":
      out.set(0, -0.82, 0);
      break;
    case "battery":
      out.set(0, -0.3, 0);
      break;
    case "chip":
      out.set(0, isDesktop ? -0.24 : 0.28, 0);
      break;
    case "backPlate":
      out.set(0, -0.24, 0);
      break;
    case "crown":
      out.set(0.04, 0, 0);
      break;
    case "strapTop":
      out.set(0, 0.52, -0.34);
      break;
    case "glass":
    default:
      out.set(0, 0, 0);
      break;
  }
}

export function WatchScene() {
  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot,
  );
  const stageGroupRef = useRef<THREE.Group | null>(null);
  const floatGroupRef = useRef<THREE.Group | null>(null);
  const poseGroupRef = useRef<THREE.Group | null>(null);
  const shadowMeshRef = useRef<THREE.Mesh | null>(null);
  const shadowMatRef = useRef<THREE.MeshBasicMaterial | null>(null);
  const partObjectsRef = useRef<
    Partial<Record<WatchPartName, THREE.Object3D | null>>
  >({});

  const smoothedProgressRef = useRef(0);
  const smoothedExplodedRef = useRef(0);
  const smoothedDragYawRef = useRef(0);
  const smoothedTiltXRef = useRef(0);
  const smoothedTiltYRef = useRef(0);
  const floatClockRef = useRef(0);
  const initializedRef = useRef(false);
  const lastExplodedAppliedRef = useRef(-1);
  const lastLabelOpacityRef = useRef(-1);
  const lastLabelVisibleRef = useRef<boolean | null>(null);

  const mathScratchRef = useRef({
    eulerA: new THREE.Euler(),
    eulerB: new THREE.Euler(),
    explodedEuler: new THREE.Euler(),
    tiltEuler: new THREE.Euler(),
    quatA: new THREE.Quaternion(),
    quatB: new THREE.Quaternion(),
    explodedQuat: new THREE.Quaternion(),
    tiltQuat: new THREE.Quaternion(),
    targetQuat: new THREE.Quaternion(),
    dragQuat: new THREE.Quaternion(),
    projVec: new THREE.Vector3(),
  });

  useEffect(() => {
    const stageGroup = stageGroupRef.current;
    if (stageGroup) {
      const map: Partial<Record<WatchPartName, THREE.Object3D | null>> = {};
      for (const partName of WATCH_PART_NAMES) {
        map[partName] = stageGroup.getObjectByName(partName) ?? null;
      }
      partObjectsRef.current = map;
    }

    const shadowTexture = createSoftBlobShadowTexture();
    const shadowMat = shadowMatRef.current;
    if (shadowMat) {
      shadowMat.map = shadowTexture;
      shadowMat.needsUpdate = true;
    }

    return () => {
      if (shadowMat) {
        shadowMat.map = null;
      }
      shadowTexture.dispose();
    };
  }, []);

  useFrame((state, delta) => {
    const stageGroup = stageGroupRef.current;
    const floatGroup = floatGroupRef.current;
    const poseGroup = poseGroupRef.current;
    const camera = state.camera;
    if (!stageGroup || !floatGroup || !poseGroup) return;

    const {
      eulerA,
      eulerB,
      explodedEuler,
      tiltEuler,
      quatA,
      quatB,
      explodedQuat,
      tiltQuat,
      targetQuat,
      dragQuat,
      projVec,
    } = mathScratchRef.current;
    const scrollState = scrollStoryRef.current;
    const {
      targetProgress,
      targetExploded,
      specsScrollWorldY,
      heroPointer,
      activeIndex,
      isDesktop,
      explodedOverlay,
    } = scrollState;
    const breakpointKey = isDesktop ? "desktop" : "mobile";
    const dragYaw = useWatchStore.getState().dragYaw;

    const inConfigurator =
      activeIndex === CONFIGURATOR_INDEX ||
      Math.abs(targetProgress - CONFIGURATOR_INDEX) < 0.35;
    const targetDragYaw = inConfigurator ? dragYaw : 0;

    let currentExploded = 0;
    let labelOpacity = 0;

    if (prefersReducedMotion) {
      smoothedProgressRef.current = activeIndex;
      currentExploded = activeIndex === EXPLODED_INDEX ? 1 : 0;
      smoothedExplodedRef.current = currentExploded;
      smoothedDragYawRef.current = targetDragYaw;
      smoothedTiltXRef.current = 0;
      smoothedTiltYRef.current = 0;
      labelOpacity = currentExploded;

      const base = SECTION_POSES[SECTION_IDS[activeIndex]][breakpointKey];
      stageGroup.position.set(
        getPosePositionX(activeIndex, base, scrollState),
        getPosePositionY(activeIndex, base, scrollState) + specsScrollWorldY,
        getPosePositionZ(activeIndex, base, scrollState),
      );
      const reducedBaseScale = getPoseScale(activeIndex, base, scrollState);
      stageGroup.scale.setScalar(
        !isDesktop && currentExploded > 0.0001
          ? THREE.MathUtils.lerp(
              reducedBaseScale,
              Math.min(reducedBaseScale, 0.46),
              currentExploded,
            )
          : reducedBaseScale,
      );

      floatGroup.position.set(0, 0, 0);
      floatGroup.rotation.set(0, 0, 0);

      eulerA.set(base.rotation[0], base.rotation[1], base.rotation[2]);
      targetQuat.setFromEuler(eulerA);
      if (currentExploded > 0.0001) {
        const expRot = EXPLODED_ROTATION[breakpointKey];
        explodedEuler.set(expRot[0], expRot[1], expRot[2]);
        explodedQuat.setFromEuler(explodedEuler);
        targetQuat.slerp(explodedQuat, currentExploded);
      }
      if (targetDragYaw !== 0) {
        dragQuat.setFromAxisAngle(UP_AXIS, targetDragYaw);
        targetQuat.premultiply(dragQuat);
      }
      poseGroup.quaternion.copy(targetQuat);

      camera.position.set(
        base.camera.position[0],
        base.camera.position[1],
        base.camera.position[2],
      );
      if (
        camera instanceof THREE.PerspectiveCamera &&
        Math.abs(camera.fov - base.camera.fov) > 0.002
      ) {
        camera.fov = base.camera.fov;
        camera.updateProjectionMatrix();
      }

      const shadowAlpha = SECTION_SHADOW_ALPHA[SECTION_IDS[activeIndex]] ?? 1;
      if (shadowMeshRef.current && shadowMatRef.current) {
        shadowMeshRef.current.visible = shadowAlpha > 0.01;
        shadowMatRef.current.opacity = shadowAlpha * SHADOW_MAX_OPACITY;
      }
    } else {
      const dt = Math.min(delta, 0.05);
      const heroTiltWeight =
        isDesktop &&
        targetProgress < HERO_INDEX + 0.48 &&
        smoothedProgressRef.current < HERO_INDEX + 0.28
          ? 1 -
            smoothstep01(
              0.04,
              0.28,
              Math.max(0, smoothedProgressRef.current - HERO_INDEX),
            )
          : 0;
      const targetTiltX = heroPointer.y * MAX_HERO_TILT_RAD * heroTiltWeight;
      const targetTiltY = heroPointer.x * MAX_HERO_TILT_RAD * heroTiltWeight;

      if (!initializedRef.current) {
        smoothedProgressRef.current = targetProgress;
        smoothedExplodedRef.current = targetExploded;
        smoothedDragYawRef.current = targetDragYaw;
        smoothedTiltXRef.current = targetTiltX;
        smoothedTiltYRef.current = targetTiltY;
        initializedRef.current = true;
      } else {
        smoothedProgressRef.current = THREE.MathUtils.damp(
          smoothedProgressRef.current,
          targetProgress,
          12,
          dt,
        );
        smoothedExplodedRef.current = THREE.MathUtils.damp(
          smoothedExplodedRef.current,
          targetExploded,
          12,
          dt,
        );
        smoothedDragYawRef.current = THREE.MathUtils.damp(
          smoothedDragYawRef.current,
          targetDragYaw,
          12,
          dt,
        );
        smoothedTiltXRef.current = THREE.MathUtils.damp(
          smoothedTiltXRef.current,
          targetTiltX,
          8,
          dt,
        );
        smoothedTiltYRef.current = THREE.MathUtils.damp(
          smoothedTiltYRef.current,
          targetTiltY,
          8,
          dt,
        );
      }

      currentExploded = Math.max(
        0,
        Math.min(1, smoothedExplodedRef.current),
      );
      labelOpacity = smoothstep01(0.68, 0.94, currentExploded);

      const maxIdx = SECTION_IDS.length - 1;
      const smoothed = Math.max(
        0,
        Math.min(smoothedProgressRef.current, maxIdx),
      );
      const idxA = Math.min(Math.floor(smoothed), maxIdx);
      const idxB = Math.min(idxA + 1, maxIdx);
      const t = idxA === idxB ? 0 : holdEase(smoothed - idxA);

      const poseA = SECTION_POSES[SECTION_IDS[idxA]][breakpointKey];
      const poseB = SECTION_POSES[SECTION_IDS[idxB]][breakpointKey];

      stageGroup.position.set(
        THREE.MathUtils.lerp(
          getPosePositionX(idxA, poseA, scrollState),
          getPosePositionX(idxB, poseB, scrollState),
          t,
        ),
        THREE.MathUtils.lerp(
          getPosePositionY(idxA, poseA, scrollState),
          getPosePositionY(idxB, poseB, scrollState),
          t,
        ) + specsScrollWorldY,
        THREE.MathUtils.lerp(
          getPosePositionZ(idxA, poseA, scrollState),
          getPosePositionZ(idxB, poseB, scrollState),
          t,
        ),
      );
      const interpolatedScale = THREE.MathUtils.lerp(
        getPoseScale(idxA, poseA, scrollState),
        getPoseScale(idxB, poseB, scrollState),
        t,
      );
      stageGroup.scale.setScalar(
        !isDesktop && currentExploded > 0.0001
          ? THREE.MathUtils.lerp(
              interpolatedScale,
              Math.min(interpolatedScale, 0.46),
              currentExploded,
            )
          : interpolatedScale,
      );

      // Gentle float disabled smoothly while exploded
      floatClockRef.current += dt;
      const floatWeight = 1 - currentExploded;
      const ft = floatClockRef.current * 1.5;
      floatGroup.rotation.set(
        (Math.cos(ft / 4) / 8) * 0.22 * floatWeight,
        (Math.sin(ft / 4) / 8) * 0.22 * floatWeight,
        (Math.sin(ft / 4) / 20) * 0.22 * floatWeight,
      );
      floatGroup.position.y = Math.sin(ft / 4) * 0.06 * floatWeight;

      eulerA.set(poseA.rotation[0], poseA.rotation[1], poseA.rotation[2]);
      eulerB.set(poseB.rotation[0], poseB.rotation[1], poseB.rotation[2]);
      quatA.setFromEuler(eulerA);
      quatB.setFromEuler(eulerB);
      targetQuat.copy(quatA).slerp(quatB, t);

      if (currentExploded > 0.0001) {
        const expRot = EXPLODED_ROTATION[breakpointKey];
        explodedEuler.set(expRot[0], expRot[1], expRot[2]);
        explodedQuat.setFromEuler(explodedEuler);
        targetQuat.slerp(explodedQuat, currentExploded);
      }

      if (
        Math.abs(smoothedTiltXRef.current) > 0.0001 ||
        Math.abs(smoothedTiltYRef.current) > 0.0001
      ) {
        tiltEuler.set(smoothedTiltXRef.current, smoothedTiltYRef.current, 0);
        tiltQuat.setFromEuler(tiltEuler);
        targetQuat.premultiply(tiltQuat);
      }

      if (Math.abs(smoothedDragYawRef.current) > 0.0001) {
        dragQuat.setFromAxisAngle(UP_AXIS, smoothedDragYawRef.current);
        targetQuat.premultiply(dragQuat);
      }
      poseGroup.quaternion.copy(targetQuat);

      camera.position.set(
        THREE.MathUtils.lerp(
          poseA.camera.position[0],
          poseB.camera.position[0],
          t,
        ),
        THREE.MathUtils.lerp(
          poseA.camera.position[1],
          poseB.camera.position[1],
          t,
        ),
        THREE.MathUtils.lerp(
          poseA.camera.position[2],
          poseB.camera.position[2],
          t,
        ),
      );
      const nextFov = THREE.MathUtils.lerp(
        poseA.camera.fov,
        poseB.camera.fov,
        t,
      );
      if (
        camera instanceof THREE.PerspectiveCamera &&
        Math.abs(camera.fov - nextFov) > 0.002
      ) {
        camera.fov = nextFov;
        camera.updateProjectionMatrix();
      }

      const shadowAlpha = THREE.MathUtils.lerp(
        SECTION_SHADOW_ALPHA[SECTION_IDS[idxA]] ?? 1,
        SECTION_SHADOW_ALPHA[SECTION_IDS[idxB]] ?? 1,
        t,
      );
      if (shadowMeshRef.current && shadowMatRef.current) {
        shadowMeshRef.current.visible = shadowAlpha > 0.01;
        shadowMatRef.current.opacity = shadowAlpha * SHADOW_MAX_OPACITY;
      }
    }

    // Apply per-part exploded offsets only when needed
    const quantizedExploded = currentExploded < 0.0005 ? 0 : currentExploded;
    if (
      quantizedExploded > 0 ||
      lastExplodedAppliedRef.current !== quantizedExploded
    ) {
      const offsets = EXPLODED_PART_OFFSETS[breakpointKey];
      const partMap = partObjectsRef.current;
      for (const partName of WATCH_PART_NAMES) {
        const obj = partMap[partName];
        if (!obj) continue;
        const basePos = WATCH_PART_POSES[partName].position;
        const off = offsets[partName];
        obj.position.set(
          basePos[0] + off[0] * quantizedExploded,
          basePos[1] + off[1] * quantizedExploded,
          basePos[2] + off[2] * quantizedExploded,
        );
      }
      lastExplodedAppliedRef.current = quantizedExploded;
    }

    // Update exploded label overlay opacity, aria-hidden, and projected SVG leader lines
    const overlayEl = explodedOverlay.overlayEl;
    if (overlayEl) {
      if (Math.abs(lastLabelOpacityRef.current - labelOpacity) > 0.004) {
        overlayEl.style.opacity = labelOpacity.toFixed(3);
        lastLabelOpacityRef.current = labelOpacity;
      }

      const labelVisible = labelOpacity > 0.05;
      if (lastLabelVisibleRef.current !== labelVisible) {
        overlayEl.setAttribute("aria-hidden", labelVisible ? "false" : "true");
        lastLabelVisibleRef.current = labelVisible;
      }

      if (labelVisible) {
        stageGroup.updateMatrixWorld(true);
        const canvasW = state.size.width;
        const canvasH = state.size.height;
        const partMap = partObjectsRef.current;

        for (const item of EXPLODED_LABELS) {
          const endpoint = explodedOverlay.endpoints[item.id];
          const lineEl = explodedOverlay.lineEls[item.id];
          const dotEl = explodedOverlay.dotEls[item.id];
          const partObj = partMap[item.part];
          if (!endpoint || !lineEl || !dotEl || !partObj) continue;

          setAnchorLocalPoint(projVec, item.id, isDesktop);
          partObj.localToWorld(projVec);
          projVec.project(camera);

          const x1 =
            (projVec.x * 0.5 + 0.5) * canvasW - explodedOverlay.overlayLeft;
          const y1 =
            (-projVec.y * 0.5 + 0.5) * canvasH - explodedOverlay.overlayTop;

          const x1Str = x1.toFixed(1);
          const y1Str = y1.toFixed(1);
          lineEl.setAttribute("x1", x1Str);
          lineEl.setAttribute("y1", y1Str);
          lineEl.setAttribute("x2", endpoint.x.toFixed(1));
          lineEl.setAttribute("y2", endpoint.y.toFixed(1));
          dotEl.setAttribute("cx", x1Str);
          dotEl.setAttribute("cy", y1Str);
        }
      }
    }
  });

  return (
    <>
      <ambientLight intensity={0.45} />
      <directionalLight position={[4, 6, 5]} intensity={1.15} />
      <directionalLight position={[-3.5, 2, -5]} intensity={0.85} />

      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.6}
          color="#ffffff"
          position={[0, 5, 2]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[8, 3, 1]}
        />
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#f4f1ea"
          position={[-5, 1.2, 3]}
          rotation={[0, Math.PI / 2.4, 0]}
          scale={[5, 6, 1]}
        />
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#e6f7ff"
          position={[5.5, 0.6, 0.5]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[6, 6, 1]}
        />
        <Lightformer
          form="rect"
          intensity={2}
          color="#ffffff"
          position={[-5.5, 0.4, -0.5]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[6, 6, 1]}
        />
        <Lightformer
          form="rect"
          intensity={2.6}
          color="#f8f8fa"
          position={[0, 1.5, -5.5]}
          rotation={[0, 0, 0]}
          scale={[7, 5, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.8}
          color="#d8f4ff"
          position={[0, -2.5, -4.5]}
          rotation={[-Math.PI / 6, 0, 0]}
          scale={[6, 3, 1]}
        />
        <Lightformer
          form="ring"
          intensity={1.2}
          color="#ffe8d6"
          position={[0, -4, 2]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={6}
        />
      </Environment>

      <group ref={stageGroupRef}>
        <group ref={floatGroupRef}>
          <group ref={poseGroupRef}>
            <WatchModel prefersReducedMotion={prefersReducedMotion} />
          </group>
        </group>

        <mesh
          ref={shadowMeshRef}
          position={[0, -2.02, -0.35]}
          rotation={[-Math.PI / 2, 0, 0]}
          renderOrder={-1}
        >
          <planeGeometry args={[3.2, 2.5]} />
          <meshBasicMaterial
            ref={shadowMatRef}
            transparent
            opacity={SHADOW_MAX_OPACITY}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      </group>
    </>
  );
}
