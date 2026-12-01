"use client";

import { Canvas } from "@react-three/fiber";
import { CAMERA_POSES } from "@/lib/config";
import { WatchScene } from "./WatchScene";

export default function SceneCanvas() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10"
    >
      <Canvas
        dpr={[1, 1.5]}
        camera={{
          position: CAMERA_POSES.desktop.position,
          fov: CAMERA_POSES.desktop.fov,
          near: 0.1,
          far: 50,
        }}
        gl={{ alpha: true, antialias: true }}
        style={{ pointerEvents: "none", touchAction: "auto" }}
      >
        <WatchScene />
      </Canvas>
    </div>
  );
}
