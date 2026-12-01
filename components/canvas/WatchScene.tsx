"use client";

import { useRef, useSyncExternalStore } from "react";
import {
  ContactShadows,
  Environment,
  Float,
  Lightformer,
  PerspectiveCamera,
} from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import {
  CAMERA_POSES,
  computeConfiguratorStagePose,
} from "@/lib/config";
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

function ResponsiveCamera() {
  const width = useThree((state) => state.size.width);
  const height = useThree((state) => state.size.height);
  const aspect = height > 0 ? width / height : 1;
  const pose = aspect < 0.85 ? CAMERA_POSES.mobile : CAMERA_POSES.desktop;

  return (
    <PerspectiveCamera
      makeDefault
      position={pose.position}
      fov={pose.fov}
      near={0.1}
      far={50}
    />
  );
}

export function WatchScene() {
  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot,
  );
  const stageGroupRef = useRef<THREE.Group | null>(null);
  const dragPivotRef = useRef<THREE.Group | null>(null);

  useFrame((state, delta) => {
    const stageGroup = stageGroupRef.current;
    const dragPivot = dragPivotRef.current;
    if (!stageGroup || !dragPivot) return;

    const { isConfiguratorActive, stageRect, dragYaw } =
      useWatchStore.getState();

    const targetPose = isConfiguratorActive
      ? computeConfiguratorStagePose(
          stageRect,
          state.size.width,
          state.size.height,
        )
      : { position: [0, 0, 0] as [number, number, number], scale: 1 };

    const targetYaw = isConfiguratorActive ? dragYaw : 0;

    if (prefersReducedMotion) {
      stageGroup.position.set(...targetPose.position);
      stageGroup.scale.setScalar(targetPose.scale);
      dragPivot.rotation.y = targetYaw;
      return;
    }

    const dt = Math.min(delta, 0.05);
    stageGroup.position.x = THREE.MathUtils.damp(
      stageGroup.position.x,
      targetPose.position[0],
      8,
      dt,
    );
    stageGroup.position.y = THREE.MathUtils.damp(
      stageGroup.position.y,
      targetPose.position[1],
      8,
      dt,
    );
    stageGroup.position.z = THREE.MathUtils.damp(
      stageGroup.position.z,
      targetPose.position[2],
      8,
      dt,
    );
    const nextScale = THREE.MathUtils.damp(
      stageGroup.scale.x,
      targetPose.scale,
      8,
      dt,
    );
    stageGroup.scale.setScalar(nextScale);

    dragPivot.rotation.y = THREE.MathUtils.damp(
      dragPivot.rotation.y,
      targetYaw,
      10,
      dt,
    );
  });

  return (
    <>
      <ResponsiveCamera />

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
          <group ref={dragPivotRef}>
            <group rotation={[0.16, -0.45, 0.06]}>
              <WatchModel prefersReducedMotion={prefersReducedMotion} />
            </group>
          </group>
        </Float>

        <ContactShadows
          position={[0, -2.35, 0]}
          opacity={0.36}
          scale={7}
          blur={2.4}
          far={5}
          resolution={256}
        />
      </group>
    </>
  );
}
