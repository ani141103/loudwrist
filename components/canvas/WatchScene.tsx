"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import {
  Environment,
  Float,
  Lightformer,
} from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  CONFIGURATOR_SECTION_INDEX,
  SECTION_IDS,
  SECTION_POSES,
  type StagePose,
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
const FOOTER_SECTION_INDEX = SECTION_IDS.length - 1;
const SECTION_SHADOW_ALPHA = [1, 1, 1, 1, 0, 1, 0] as const;
const SHADOW_MAX_OPACITY = 0.85;

function holdEase(t: number): number {
  if (t <= HOLD_RATIO) return 0;
  if (t >= 1 - HOLD_RATIO) return 1;
  const u = (t - HOLD_RATIO) / (1 - 2 * HOLD_RATIO);
  return u * u * (3 - 2 * u);
}

function getPosePositionX(
  index: number,
  base: WatchPose,
  cfgPose: StagePose | null,
  ftrPose: StagePose | null,
): number {
  if (index === CONFIGURATOR_SECTION_INDEX && cfgPose) {
    return cfgPose.position[0];
  }
  if (index === FOOTER_SECTION_INDEX && ftrPose) {
    return ftrPose.position[0];
  }
  return base.position[0];
}

function getPosePositionY(
  index: number,
  base: WatchPose,
  cfgPose: StagePose | null,
  ftrPose: StagePose | null,
): number {
  if (index === CONFIGURATOR_SECTION_INDEX && cfgPose) {
    return cfgPose.position[1];
  }
  if (index === FOOTER_SECTION_INDEX && ftrPose) {
    return ftrPose.position[1];
  }
  return base.position[1];
}

function getPosePositionZ(
  index: number,
  base: WatchPose,
  cfgPose: StagePose | null,
  ftrPose: StagePose | null,
): number {
  if (index === CONFIGURATOR_SECTION_INDEX && cfgPose) {
    return cfgPose.position[2];
  }
  if (index === FOOTER_SECTION_INDEX && ftrPose) {
    return ftrPose.position[2];
  }
  return base.position[2];
}

function getPoseScale(
  index: number,
  base: WatchPose,
  cfgPose: StagePose | null,
  ftrPose: StagePose | null,
): number {
  if (index === CONFIGURATOR_SECTION_INDEX && cfgPose) {
    return cfgPose.scale;
  }
  if (index === FOOTER_SECTION_INDEX && ftrPose) {
    return ftrPose.scale;
  }
  return base.scale;
}

export function WatchScene() {
  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot,
  );
  const stageGroupRef = useRef<THREE.Group | null>(null);
  const poseGroupRef = useRef<THREE.Group | null>(null);
  const shadowMeshRef = useRef<THREE.Mesh | null>(null);
  const shadowMatRef = useRef<THREE.MeshBasicMaterial | null>(null);
  const smoothedProgressRef = useRef(0);
  const smoothedDragYawRef = useRef(0);
  const initializedRef = useRef(false);

  useEffect(() => {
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

  const mathScratchRef = useRef({
    eulerA: new THREE.Euler(),
    eulerB: new THREE.Euler(),
    quatA: new THREE.Quaternion(),
    quatB: new THREE.Quaternion(),
    targetQuat: new THREE.Quaternion(),
    dragQuat: new THREE.Quaternion(),
  });

  useFrame((state, delta) => {
    const stageGroup = stageGroupRef.current;
    const poseGroup = poseGroupRef.current;
    const camera = state.camera;
    if (!stageGroup || !poseGroup) return;

    const { eulerA, eulerB, quatA, quatB, targetQuat, dragQuat } =
      mathScratchRef.current;
    const {
      targetProgress,
      activeIndex,
      isDesktop,
      configuratorPose,
      footerPose,
    } = scrollStoryRef.current;
    const breakpointKey = isDesktop ? "desktop" : "mobile";
    const dragYaw = useWatchStore.getState().dragYaw;

    const inConfigurator =
      activeIndex === CONFIGURATOR_SECTION_INDEX ||
      Math.abs(targetProgress - CONFIGURATOR_SECTION_INDEX) < 0.35;
    const targetDragYaw = inConfigurator ? dragYaw : 0;

    if (prefersReducedMotion) {
      smoothedProgressRef.current = activeIndex;
      smoothedDragYawRef.current = targetDragYaw;

      const base = SECTION_POSES[SECTION_IDS[activeIndex]][breakpointKey];
      stageGroup.position.set(
        getPosePositionX(activeIndex, base, configuratorPose, footerPose),
        getPosePositionY(activeIndex, base, configuratorPose, footerPose),
        getPosePositionZ(activeIndex, base, configuratorPose, footerPose),
      );
      stageGroup.scale.setScalar(
        getPoseScale(activeIndex, base, configuratorPose, footerPose),
      );

      eulerA.set(base.rotation[0], base.rotation[1], base.rotation[2]);
      targetQuat.setFromEuler(eulerA);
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

      const shadowAlpha = SECTION_SHADOW_ALPHA[activeIndex] ?? 1;
      if (shadowMeshRef.current && shadowMatRef.current) {
        shadowMeshRef.current.visible = shadowAlpha > 0.01;
        shadowMatRef.current.opacity = shadowAlpha * SHADOW_MAX_OPACITY;
      }
      return;
    }

    const dt = Math.min(delta, 0.05);
    if (!initializedRef.current) {
      smoothedProgressRef.current = targetProgress;
      smoothedDragYawRef.current = targetDragYaw;
      initializedRef.current = true;
    } else {
      smoothedProgressRef.current = THREE.MathUtils.damp(
        smoothedProgressRef.current,
        targetProgress,
        12,
        dt,
      );
      smoothedDragYawRef.current = THREE.MathUtils.damp(
        smoothedDragYawRef.current,
        targetDragYaw,
        12,
        dt,
      );
    }

    const maxIdx = SECTION_IDS.length - 1;
    const smoothed = Math.max(0, Math.min(smoothedProgressRef.current, maxIdx));
    const idxA = Math.min(Math.floor(smoothed), maxIdx);
    const idxB = Math.min(idxA + 1, maxIdx);
    const t = idxA === idxB ? 0 : holdEase(smoothed - idxA);

    const poseA = SECTION_POSES[SECTION_IDS[idxA]][breakpointKey];
    const poseB = SECTION_POSES[SECTION_IDS[idxB]][breakpointKey];

    const posX = THREE.MathUtils.lerp(
      getPosePositionX(idxA, poseA, configuratorPose, footerPose),
      getPosePositionX(idxB, poseB, configuratorPose, footerPose),
      t,
    );
    const posY = THREE.MathUtils.lerp(
      getPosePositionY(idxA, poseA, configuratorPose, footerPose),
      getPosePositionY(idxB, poseB, configuratorPose, footerPose),
      t,
    );
    const posZ = THREE.MathUtils.lerp(
      getPosePositionZ(idxA, poseA, configuratorPose, footerPose),
      getPosePositionZ(idxB, poseB, configuratorPose, footerPose),
      t,
    );
    const scale = THREE.MathUtils.lerp(
      getPoseScale(idxA, poseA, configuratorPose, footerPose),
      getPoseScale(idxB, poseB, configuratorPose, footerPose),
      t,
    );

    stageGroup.position.set(posX, posY, posZ);
    stageGroup.scale.setScalar(scale);

    eulerA.set(poseA.rotation[0], poseA.rotation[1], poseA.rotation[2]);
    eulerB.set(poseB.rotation[0], poseB.rotation[1], poseB.rotation[2]);
    quatA.setFromEuler(eulerA);
    quatB.setFromEuler(eulerB);
    targetQuat.copy(quatA).slerp(quatB, t);

    if (Math.abs(smoothedDragYawRef.current) > 0.0001) {
      dragQuat.setFromAxisAngle(UP_AXIS, smoothedDragYawRef.current);
      targetQuat.premultiply(dragQuat);
    }
    poseGroup.quaternion.copy(targetQuat);

    camera.position.set(
      THREE.MathUtils.lerp(poseA.camera.position[0], poseB.camera.position[0], t),
      THREE.MathUtils.lerp(poseA.camera.position[1], poseB.camera.position[1], t),
      THREE.MathUtils.lerp(poseA.camera.position[2], poseB.camera.position[2], t),
    );
    const nextFov = THREE.MathUtils.lerp(poseA.camera.fov, poseB.camera.fov, t);
    if (
      camera instanceof THREE.PerspectiveCamera &&
      Math.abs(camera.fov - nextFov) > 0.002
    ) {
      camera.fov = nextFov;
      camera.updateProjectionMatrix();
    }

    const shadowAlpha = THREE.MathUtils.lerp(
      SECTION_SHADOW_ALPHA[idxA] ?? 1,
      SECTION_SHADOW_ALPHA[idxB] ?? 1,
      t,
    );
    if (shadowMeshRef.current && shadowMatRef.current) {
      shadowMeshRef.current.visible = shadowAlpha > 0.01;
      shadowMatRef.current.opacity = shadowAlpha * SHADOW_MAX_OPACITY;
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
        <Float
          enabled={!prefersReducedMotion}
          speed={1.5}
          rotationIntensity={0.22}
          floatIntensity={0.3}
          floatingRange={[-0.06, 0.06]}
        >
          <group ref={poseGroupRef}>
            <WatchModel prefersReducedMotion={prefersReducedMotion} />
          </group>
        </Float>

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
