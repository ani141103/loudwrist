"use client";

import { useSyncExternalStore } from "react";
import {
  ContactShadows,
  Environment,
  Float,
  Lightformer,
  PerspectiveCamera,
} from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { CAMERA_POSES } from "@/lib/config";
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

  return (
    <>
      <ResponsiveCamera />

      <ambientLight intensity={0.45} />
      <directionalLight position={[4, 6, 5]} intensity={1.15} />
      <directionalLight position={[-3.5, 2, -5]} intensity={0.85} />

      <Environment resolution={256} frames={1}>
        {/* Overhead key strip */}
        <Lightformer
          form="rect"
          intensity={2.6}
          color="#ffffff"
          position={[0, 5, 2]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[8, 3, 1]}
        />
        {/* Front-left softbox */}
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#f4f1ea"
          position={[-5, 1.2, 3]}
          rotation={[0, Math.PI / 2.4, 0]}
          scale={[5, 6, 1]}
        />
        {/* Right side rim & crown highlight */}
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#e6f7ff"
          position={[5.5, 0.6, 0.5]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[6, 6, 1]}
        />
        {/* Left side rim */}
        <Lightformer
          form="rect"
          intensity={2}
          color="#ffffff"
          position={[-5.5, 0.4, -0.5]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[6, 6, 1]}
        />
        {/* Rear studio fill for backPlate, sensor & rear straps */}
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
        {/* Bottom bounce */}
        <Lightformer
          form="ring"
          intensity={1.2}
          color="#ffe8d6"
          position={[0, -4, 2]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={6}
        />
      </Environment>

      <Float
        enabled={!prefersReducedMotion}
        speed={1.5}
        rotationIntensity={0.22}
        floatIntensity={0.3}
        floatingRange={[-0.06, 0.06]}
      >
        <group rotation={[0.16, -0.45, 0.06]}>
          <WatchModel />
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
    </>
  );
}
