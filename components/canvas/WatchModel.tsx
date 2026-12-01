"use client";

import { useEffect, useMemo, useRef } from "react";
import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  CASE_FINISHES,
  STRAP_COLORS,
  STRAP_MATERIALS,
  WATCH_DEFAULT_COLORS,
  WATCH_PART_POSES,
  WATCH_PARTS,
  type StrapMaterialId,
} from "@/lib/config";
import {
  createBrushedMetalBumpTexture,
  createLeatherBumpTexture,
  createMatteBeadBumpTexture,
  createSiliconeBumpTexture,
  createWovenBumpTexture,
} from "@/lib/proceduralTextures";
import { useWatchStore } from "@/store/useWatchStore";
import { WatchScreen } from "./WatchScreen";

function createRoundedRectPath(
  width: number,
  height: number,
  radius: number,
  clockwise: boolean,
): THREE.Path {
  const path = new THREE.Path();
  const hw = width / 2;
  const hh = height / 2;
  const r = Math.min(radius, hw, hh);

  if (clockwise) {
    path.moveTo(-hw + r, hh);
    path.lineTo(hw - r, hh);
    path.quadraticCurveTo(hw, hh, hw, hh - r);
    path.lineTo(hw, -hh + r);
    path.quadraticCurveTo(hw, -hh, hw - r, -hh);
    path.lineTo(-hw + r, -hh);
    path.quadraticCurveTo(-hw, -hh, -hw, -hh + r);
    path.lineTo(-hw, hh - r);
    path.quadraticCurveTo(-hw, hh, -hw + r, hh);
  } else {
    path.moveTo(-hw + r, -hh);
    path.lineTo(hw - r, -hh);
    path.quadraticCurveTo(hw, -hh, hw, -hh + r);
    path.lineTo(hw, hh - r);
    path.quadraticCurveTo(hw, hh, hw - r, hh);
    path.lineTo(-hw + r, hh);
    path.quadraticCurveTo(-hw, hh, -hw, hh - r);
    path.lineTo(-hw, -hh + r);
    path.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  }

  return path;
}

function createRoundedPlateGeometry(
  width: number,
  height: number,
  cornerRadius: number,
  depth: number,
  bevelThickness: number,
  bevelSize: number,
): THREE.ExtrudeGeometry {
  const outer = createRoundedRectPath(width, height, cornerRadius, false);
  const shape = new THREE.Shape(outer.getPoints(32));

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness,
    bevelSize,
    bevelSegments: 4,
    curveSegments: 16,
  });
  geometry.translate(0, 0, -depth / 2);
  geometry.computeVertexNormals();
  return geometry;
}

function createHollowCaseGeometry(): THREE.ExtrudeGeometry {
  const outer = createRoundedRectPath(1.68, 1.96, 0.22, false);
  const shape = new THREE.Shape(outer.getPoints(32));
  const hole = createRoundedRectPath(1.36, 1.64, 0.14, true);
  shape.holes.push(hole);

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.38,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.025,
    bevelSegments: 4,
    curveSegments: 16,
  });
  geometry.translate(0, 0, -0.19);
  geometry.computeVertexNormals();
  return geometry;
}

function createStrapCurve(direction: 1 | -1): THREE.CubicBezierCurve {
  return new THREE.CubicBezierCurve(
    new THREE.Vector2(0.05, 0.02 * direction),
    new THREE.Vector2(0.01, 0.42 * direction),
    new THREE.Vector2(-0.44, 0.74 * direction),
    new THREE.Vector2(-1.26, 0.56 * direction),
  );
}

function getStrapFrameAt(direction: 1 | -1, t: number) {
  const curve = createStrapCurve(direction);
  const pt = curve.getPoint(t);
  const tangent = curve.getTangent(t).normalize();
  const nx = direction === 1 ? -tangent.y : tangent.y;
  const ny = direction === 1 ? tangent.x : -tangent.x;
  const rawThickness = THREE.MathUtils.lerp(0.14, 0.09, t);

  return {
    position: [
      0,
      pt.y + ny * (rawThickness * 0.5),
      pt.x + nx * (rawThickness * 0.5),
    ] as [number, number, number],
    rotation: [Math.atan2(tangent.x, tangent.y), 0, 0] as [
      number,
      number,
      number,
    ],
    thickness: rawThickness + 0.036,
  };
}

function createCurvedStrapGeometry(direction: 1 | -1): THREE.ExtrudeGeometry {
  const curve = createStrapCurve(direction);
  const segments = 24;
  const outerPoints: THREE.Vector2[] = [];
  const innerPoints: THREE.Vector2[] = [];

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const pt = curve.getPoint(t);
    const tangent = curve.getTangent(t).normalize();
    const nx = direction === 1 ? -tangent.y : tangent.y;
    const ny = direction === 1 ? tangent.x : -tangent.x;
    const thickness = THREE.MathUtils.lerp(0.14, 0.09, t);

    outerPoints.push(pt);
    innerPoints.push(
      new THREE.Vector2(pt.x + nx * thickness, pt.y + ny * thickness),
    );
  }

  const shape = new THREE.Shape();
  shape.moveTo(outerPoints[0].x, outerPoints[0].y);
  for (let i = 1; i < outerPoints.length; i++) {
    shape.lineTo(outerPoints[i].x, outerPoints[i].y);
  }
  for (let i = innerPoints.length - 1; i >= 0; i--) {
    shape.lineTo(innerPoints[i].x, innerPoints[i].y);
  }
  shape.closePath();

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.84,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.018,
    bevelSegments: 3,
    curveSegments: 16,
  });

  geometry.translate(0, 0, -0.42);
  geometry.rotateY(-Math.PI / 2);
  geometry.computeVertexNormals();
  return geometry;
}

const TOP_KEEPER_FRAME = getStrapFrameAt(1, 0.5);
const BOTTOM_KEEPER_FRAME = getStrapFrameAt(-1, 0.5);
const BUCKLE_FRAME = getStrapFrameAt(-1, 0.94);

interface ProceduralTexturePool {
  brushed: THREE.CanvasTexture;
  matte: THREE.CanvasTexture;
  silicone: THREE.CanvasTexture;
  woven: THREE.CanvasTexture;
  leather: THREE.CanvasTexture;
}

function lerpMaterial(
  mat: THREE.MeshStandardMaterial | null,
  targetColor: THREE.Color,
  hex: string,
  metalness: number,
  roughness: number,
  alpha: number,
  bumpScale?: number,
) {
  if (!mat) return;
  targetColor.set(hex);
  mat.color.lerp(targetColor, alpha);
  mat.metalness = THREE.MathUtils.lerp(mat.metalness, metalness, alpha);
  mat.roughness = THREE.MathUtils.lerp(mat.roughness, roughness, alpha);
  if (bumpScale !== undefined) {
    mat.bumpScale = THREE.MathUtils.lerp(mat.bumpScale, bumpScale, alpha);
  }
}

export function WatchModel({
  prefersReducedMotion = false,
}: {
  prefersReducedMotion?: boolean;
}) {
  const caseGeometry = useMemo(() => createHollowCaseGeometry(), []);
  const backPlateGeometry = useMemo(
    () => createRoundedPlateGeometry(1.38, 1.66, 0.13, 0.024, 0.012, 0.012),
    [],
  );
  const glassGeometry = useMemo(
    () => createRoundedPlateGeometry(1.36, 1.64, 0.13, 0.018, 0.012, 0.012),
    [],
  );
  const strapTopGeometry = useMemo(() => createCurvedStrapGeometry(1), []);
  const strapBottomGeometry = useMemo(() => createCurvedStrapGeometry(-1), []);

  const caseMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const lugMat1Ref = useRef<THREE.MeshStandardMaterial | null>(null);
  const lugMat2Ref = useRef<THREE.MeshStandardMaterial | null>(null);
  const lugMat3Ref = useRef<THREE.MeshStandardMaterial | null>(null);
  const lugMat4Ref = useRef<THREE.MeshStandardMaterial | null>(null);
  const backPlateMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const crownMat1Ref = useRef<THREE.MeshStandardMaterial | null>(null);
  const crownMat2Ref = useRef<THREE.MeshStandardMaterial | null>(null);
  const crownAccentMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const sideButtonMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const strapTopMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const strapBottomMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const keeperTopMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const keeperBottomMatRef = useRef<THREE.MeshStandardMaterial | null>(null);

  const texturesRef = useRef<ProceduralTexturePool | null>(null);
  const appliedCaseBumpRef = useRef<"brushed" | "matte" | null>(null);
  const appliedStrapMatRef = useRef<StrapMaterialId | null>(null);
  const targetColorRef = useRef(new THREE.Color());

  useEffect(() => {
    return () => {
      caseGeometry.dispose();
      backPlateGeometry.dispose();
      glassGeometry.dispose();
      strapTopGeometry.dispose();
      strapBottomGeometry.dispose();
    };
  }, [
    caseGeometry,
    backPlateGeometry,
    glassGeometry,
    strapTopGeometry,
    strapBottomGeometry,
  ]);

  useEffect(() => {
    const pool: ProceduralTexturePool = {
      brushed: createBrushedMetalBumpTexture(),
      matte: createMatteBeadBumpTexture(),
      silicone: createSiliconeBumpTexture(),
      woven: createWovenBumpTexture(),
      leather: createLeatherBumpTexture(),
    };
    texturesRef.current = pool;

    const caseMat = caseMatRef.current;
    const backPlateMat = backPlateMatRef.current;
    const strapTopMat = strapTopMatRef.current;
    const strapBottomMat = strapBottomMatRef.current;

    if (caseMat) {
      caseMat.bumpMap = pool.brushed;
      caseMat.needsUpdate = true;
    }
    if (backPlateMat) {
      backPlateMat.bumpMap = pool.brushed;
      backPlateMat.needsUpdate = true;
    }
    if (strapTopMat) {
      strapTopMat.bumpMap = pool.silicone;
      strapTopMat.needsUpdate = true;
    }
    if (strapBottomMat) {
      strapBottomMat.bumpMap = pool.silicone;
      strapBottomMat.needsUpdate = true;
    }

    appliedCaseBumpRef.current = "brushed";
    appliedStrapMatRef.current = "silicone";

    return () => {
      if (caseMat) caseMat.bumpMap = null;
      if (backPlateMat) backPlateMat.bumpMap = null;
      if (strapTopMat) strapTopMat.bumpMap = null;
      if (strapBottomMat) strapBottomMat.bumpMap = null;

      pool.brushed.dispose();
      pool.matte.dispose();
      pool.silicone.dispose();
      pool.woven.dispose();
      pool.leather.dispose();
      texturesRef.current = null;
    };
  }, []);

  useFrame((_, delta) => {
    const pool = texturesRef.current;
    const { caseFinish, strapColor, strapMaterial } = useWatchStore.getState();

    const finish =
      CASE_FINISHES.find((f) => f.id === caseFinish) ?? CASE_FINISHES[0];
    const strapTone =
      STRAP_COLORS.find((s) => s.id === strapColor) ?? STRAP_COLORS[0];
    const strapMatCfg =
      STRAP_MATERIALS.find((m) => m.id === strapMaterial) ?? STRAP_MATERIALS[0];

    const alpha = prefersReducedMotion
      ? 1
      : 1 - Math.exp(-10 * Math.min(delta, 0.05));
    const targetColor = targetColorRef.current;

    if (pool && appliedCaseBumpRef.current !== finish.bumpType) {
      const nextBump =
        finish.bumpType === "brushed" ? pool.brushed : pool.matte;
      if (caseMatRef.current) {
        caseMatRef.current.bumpMap = nextBump;
        caseMatRef.current.needsUpdate = true;
      }
      if (backPlateMatRef.current) {
        backPlateMatRef.current.bumpMap = nextBump;
        backPlateMatRef.current.needsUpdate = true;
      }
      appliedCaseBumpRef.current = finish.bumpType;
    }

    if (pool && appliedStrapMatRef.current !== strapMatCfg.id) {
      const nextStrapBump = pool[strapMatCfg.id];
      if (strapTopMatRef.current) {
        strapTopMatRef.current.bumpMap = nextStrapBump;
        strapTopMatRef.current.needsUpdate = true;
      }
      if (strapBottomMatRef.current) {
        strapBottomMatRef.current.bumpMap = nextStrapBump;
        strapBottomMatRef.current.needsUpdate = true;
      }
      appliedStrapMatRef.current = strapMatCfg.id;
    }

    lerpMaterial(
      caseMatRef.current,
      targetColor,
      finish.swatch,
      finish.metalness,
      finish.roughness,
      alpha,
      finish.bumpScale,
    );
    lerpMaterial(
      backPlateMatRef.current,
      targetColor,
      finish.backPlate,
      finish.metalness,
      finish.roughness,
      alpha,
      finish.bumpScale,
    );
    lerpMaterial(
      lugMat1Ref.current,
      targetColor,
      finish.bezel,
      finish.metalness * 0.9,
      finish.roughness + 0.04,
      alpha,
    );
    lerpMaterial(
      lugMat2Ref.current,
      targetColor,
      finish.bezel,
      finish.metalness * 0.9,
      finish.roughness + 0.04,
      alpha,
    );
    lerpMaterial(
      lugMat3Ref.current,
      targetColor,
      finish.bezel,
      finish.metalness * 0.9,
      finish.roughness + 0.04,
      alpha,
    );
    lerpMaterial(
      lugMat4Ref.current,
      targetColor,
      finish.bezel,
      finish.metalness * 0.9,
      finish.roughness + 0.04,
      alpha,
    );
    lerpMaterial(
      crownMat1Ref.current,
      targetColor,
      finish.crown,
      Math.max(finish.metalness, 0.55),
      Math.min(finish.roughness, 0.38),
      alpha,
    );
    lerpMaterial(
      crownMat2Ref.current,
      targetColor,
      finish.crown,
      Math.max(finish.metalness, 0.55),
      Math.min(finish.roughness, 0.38),
      alpha,
    );
    lerpMaterial(
      crownAccentMatRef.current,
      targetColor,
      finish.crownAccent,
      0.2,
      0.35,
      alpha,
    );
    lerpMaterial(
      sideButtonMatRef.current,
      targetColor,
      finish.sideButton,
      Math.max(finish.metalness * 0.9, 0.45),
      finish.roughness,
      alpha,
    );

    lerpMaterial(
      strapTopMatRef.current,
      targetColor,
      strapTone.swatch,
      strapMatCfg.metalness,
      strapMatCfg.roughness,
      alpha,
      strapMatCfg.bumpScale,
    );
    lerpMaterial(
      strapBottomMatRef.current,
      targetColor,
      strapTone.swatch,
      strapMatCfg.metalness,
      strapMatCfg.roughness,
      alpha,
      strapMatCfg.bumpScale,
    );
    lerpMaterial(
      keeperTopMatRef.current,
      targetColor,
      strapTone.keeper,
      strapMatCfg.metalness,
      strapMatCfg.roughness,
      alpha,
    );
    lerpMaterial(
      keeperBottomMatRef.current,
      targetColor,
      strapTone.keeper,
      strapMatCfg.metalness,
      strapMatCfg.roughness,
      alpha,
    );
  });

  return (
    <group>
      {/* 1. Hollow square case frame + lug horns */}
      <group
        name={WATCH_PARTS.caseBody}
        position={WATCH_PART_POSES.caseBody.position}
      >
        <mesh geometry={caseGeometry} castShadow receiveShadow>
          <meshStandardMaterial
            ref={caseMatRef}
            color={WATCH_DEFAULT_COLORS.caseBody}
            metalness={0.52}
            roughness={0.36}
            bumpScale={0.01}
          />
        </mesh>
        <RoundedBox
          args={[0.16, 0.2, 0.26]}
          radius={0.04}
          smoothness={4}
          position={[-0.56, 1.02, -0.02]}
        >
          <meshStandardMaterial
            ref={lugMat1Ref}
            color={WATCH_DEFAULT_COLORS.caseBezel}
            metalness={0.48}
            roughness={0.4}
          />
        </RoundedBox>
        <RoundedBox
          args={[0.16, 0.2, 0.26]}
          radius={0.04}
          smoothness={4}
          position={[0.56, 1.02, -0.02]}
        >
          <meshStandardMaterial
            ref={lugMat2Ref}
            color={WATCH_DEFAULT_COLORS.caseBezel}
            metalness={0.48}
            roughness={0.4}
          />
        </RoundedBox>
        <RoundedBox
          args={[0.16, 0.2, 0.26]}
          radius={0.04}
          smoothness={4}
          position={[-0.56, -1.02, -0.02]}
        >
          <meshStandardMaterial
            ref={lugMat3Ref}
            color={WATCH_DEFAULT_COLORS.caseBezel}
            metalness={0.48}
            roughness={0.4}
          />
        </RoundedBox>
        <RoundedBox
          args={[0.16, 0.2, 0.26]}
          radius={0.04}
          smoothness={4}
          position={[0.56, -1.02, -0.02]}
        >
          <meshStandardMaterial
            ref={lugMat4Ref}
            color={WATCH_DEFAULT_COLORS.caseBezel}
            metalness={0.48}
            roughness={0.4}
          />
        </RoundedBox>
      </group>

      {/* 2. Shallow chamfered back plate + readable optical sensor array */}
      <group
        name={WATCH_PARTS.backPlate}
        position={WATCH_PART_POSES.backPlate.position}
      >
        <mesh geometry={backPlateGeometry}>
          <meshStandardMaterial
            ref={backPlateMatRef}
            color={WATCH_DEFAULT_COLORS.backPlate}
            metalness={0.55}
            roughness={0.34}
            bumpScale={0.01}
          />
        </mesh>
        <mesh position={[0, 0, -0.028]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.38, 0.42, 0.02, 32]} />
          <meshStandardMaterial
            color={WATCH_DEFAULT_COLORS.sensorRing}
            metalness={0.65}
            roughness={0.28}
          />
        </mesh>
        <mesh position={[0, 0, -0.038]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.26, 0.26, 0.016, 24]} />
          <meshStandardMaterial
            color={WATCH_DEFAULT_COLORS.sensorLens}
            metalness={0.2}
            roughness={0.14}
          />
        </mesh>
        <mesh position={[0, 0, -0.045]}>
          <torusGeometry args={[0.18, 0.018, 12, 32]} />
          <meshStandardMaterial
            color={WATCH_DEFAULT_COLORS.sensorAccent}
            emissive={WATCH_DEFAULT_COLORS.sensorAccent}
            emissiveIntensity={0.45}
            roughness={0.25}
          />
        </mesh>
        <mesh position={[-0.085, 0, -0.046]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 0.01, 16]} />
          <meshStandardMaterial
            color={WATCH_DEFAULT_COLORS.sensorAccent}
            emissive={WATCH_DEFAULT_COLORS.sensorAccent}
            emissiveIntensity={0.6}
            roughness={0.2}
          />
        </mesh>
        <mesh position={[0.085, 0, -0.046]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 0.01, 16]} />
          <meshStandardMaterial
            color={WATCH_DEFAULT_COLORS.sensorAccent}
            emissive={WATCH_DEFAULT_COLORS.sensorAccent}
            emissiveIntensity={0.6}
            roughness={0.2}
          />
        </mesh>
      </group>

      {/* 3. Internal battery cell */}
      <group
        name={WATCH_PARTS.battery}
        position={WATCH_PART_POSES.battery.position}
      >
        <RoundedBox args={[0.96, 1.14, 0.08]} radius={0.025} smoothness={3}>
          <meshStandardMaterial
            color={WATCH_DEFAULT_COLORS.battery}
            metalness={0.18}
            roughness={0.45}
          />
        </RoundedBox>
        <RoundedBox
          args={[0.32, 0.14, 0.02]}
          radius={0.01}
          smoothness={2}
          position={[0, 0.62, 0]}
        >
          <meshStandardMaterial
            color={WATCH_DEFAULT_COLORS.batteryTab}
            metalness={0.4}
            roughness={0.5}
          />
        </RoundedBox>
      </group>

      {/* 4. Internal SiP / logic chip */}
      <group name={WATCH_PARTS.chip} position={WATCH_PART_POSES.chip.position}>
        <RoundedBox args={[1.04, 1.24, 0.03]} radius={0.012} smoothness={2}>
          <meshStandardMaterial
            color={WATCH_DEFAULT_COLORS.chipBoard}
            metalness={0.22}
            roughness={0.55}
          />
        </RoundedBox>
        <RoundedBox
          args={[0.48, 0.48, 0.026]}
          radius={0.01}
          smoothness={3}
          position={[0, 0.08, 0.026]}
        >
          <meshStandardMaterial
            color={WATCH_DEFAULT_COLORS.chipDie}
            metalness={0.85}
            roughness={0.22}
          />
        </RoundedBox>
        <RoundedBox
          args={[0.66, 0.08, 0.018]}
          radius={0.008}
          smoothness={2}
          position={[0, -0.38, 0.022]}
        >
          <meshStandardMaterial
            color={WATCH_DEFAULT_COLORS.chipPins}
            metalness={0.9}
            roughness={0.2}
          />
        </RoundedBox>
      </group>

      {/* 5. Live canvas-texture OLED screen */}
      <WatchScreen />

      {/* 6. Thin, nearly flush clear crystal (no transmission) */}
      <group
        name={WATCH_PARTS.glass}
        position={WATCH_PART_POSES.glass.position}
      >
        <mesh geometry={glassGeometry}>
          <meshPhysicalMaterial
            color={WATCH_DEFAULT_COLORS.glass}
            transparent
            opacity={0.12}
            roughness={0.05}
            metalness={0.05}
            clearcoat={1}
            clearcoatRoughness={0.04}
            ior={1.5}
            reflectivity={0.9}
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* 7. Rotating crown + accent ring */}
      <group
        name={WATCH_PARTS.crown}
        position={WATCH_PART_POSES.crown.position}
      >
        <mesh rotation={[0, 0, -Math.PI / 2]}>
          <cylinderGeometry args={[0.11, 0.11, 0.14, 24]} />
          <meshStandardMaterial
            ref={crownMat1Ref}
            color={WATCH_DEFAULT_COLORS.crown}
            metalness={0.62}
            roughness={0.3}
          />
        </mesh>
        <mesh position={[0.04, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
          <cylinderGeometry args={[0.135, 0.135, 0.1, 24]} />
          <meshStandardMaterial
            ref={crownMat2Ref}
            color={WATCH_DEFAULT_COLORS.crown}
            metalness={0.62}
            roughness={0.32}
          />
        </mesh>
        <mesh position={[-0.015, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
          <cylinderGeometry args={[0.125, 0.125, 0.032, 24]} />
          <meshStandardMaterial
            ref={crownAccentMatRef}
            color={WATCH_DEFAULT_COLORS.crownAccent}
            metalness={0.2}
            roughness={0.35}
          />
        </mesh>
      </group>

      {/* 8. Flush side action button */}
      <group
        name={WATCH_PARTS.sideButton}
        position={WATCH_PART_POSES.sideButton.position}
      >
        <RoundedBox args={[0.1, 0.44, 0.16]} radius={0.04} smoothness={4}>
          <meshStandardMaterial
            ref={sideButtonMatRef}
            color={WATCH_DEFAULT_COLORS.sideButton}
            metalness={0.58}
            roughness={0.34}
          />
        </RoundedBox>
      </group>

      {/* 9. Curved top strap + lug pin + curve-fitted keeper */}
      <group
        name={WATCH_PARTS.strapTop}
        position={WATCH_PART_POSES.strapTop.position}
      >
        <mesh position={[0, 0.04, -0.02]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.04, 0.04, 0.96, 16]} />
          <meshStandardMaterial
            color={WATCH_DEFAULT_COLORS.lugPin}
            metalness={0.8}
            roughness={0.25}
          />
        </mesh>
        <mesh geometry={strapTopGeometry}>
          <meshStandardMaterial
            ref={strapTopMatRef}
            color={WATCH_DEFAULT_COLORS.strap}
            metalness={0.04}
            roughness={0.78}
            bumpScale={0.008}
          />
        </mesh>
        <RoundedBox
          args={[0.93, 0.12, TOP_KEEPER_FRAME.thickness + 0.045]}
          radius={0.022}
          smoothness={3}
          position={TOP_KEEPER_FRAME.position}
          rotation={TOP_KEEPER_FRAME.rotation}
        >
          <meshStandardMaterial
            ref={keeperTopMatRef}
            color={WATCH_DEFAULT_COLORS.strapKeeper}
            metalness={0.05}
            roughness={0.82}
          />
        </RoundedBox>
      </group>

      {/* 10. Curved bottom strap + lug pin + keeper + buckle frame & pin */}
      <group
        name={WATCH_PARTS.strapBottom}
        position={WATCH_PART_POSES.strapBottom.position}
      >
        <mesh position={[0, -0.04, -0.02]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.04, 0.04, 0.96, 16]} />
          <meshStandardMaterial
            color={WATCH_DEFAULT_COLORS.lugPin}
            metalness={0.8}
            roughness={0.25}
          />
        </mesh>
        <mesh geometry={strapBottomGeometry}>
          <meshStandardMaterial
            ref={strapBottomMatRef}
            color={WATCH_DEFAULT_COLORS.strap}
            metalness={0.04}
            roughness={0.78}
            bumpScale={0.008}
          />
        </mesh>
        <RoundedBox
          args={[0.93, 0.12, BOTTOM_KEEPER_FRAME.thickness + 0.045]}
          radius={0.022}
          smoothness={3}
          position={BOTTOM_KEEPER_FRAME.position}
          rotation={BOTTOM_KEEPER_FRAME.rotation}
        >
          <meshStandardMaterial
            ref={keeperBottomMatRef}
            color={WATCH_DEFAULT_COLORS.strapKeeper}
            metalness={0.05}
            roughness={0.82}
          />
        </RoundedBox>

        <group
          position={BUCKLE_FRAME.position}
          rotation={BUCKLE_FRAME.rotation}
        >
          <RoundedBox
            args={[0.06, 0.28, BUCKLE_FRAME.thickness + 0.07]}
            radius={0.015}
            smoothness={3}
            position={[-0.47, 0, 0]}
          >
            <meshStandardMaterial
              color={WATCH_DEFAULT_COLORS.buckle}
              metalness={0.72}
              roughness={0.28}
            />
          </RoundedBox>
          <RoundedBox
            args={[0.06, 0.28, BUCKLE_FRAME.thickness + 0.07]}
            radius={0.015}
            smoothness={3}
            position={[0.47, 0, 0]}
          >
            <meshStandardMaterial
              color={WATCH_DEFAULT_COLORS.buckle}
              metalness={0.72}
              roughness={0.28}
            />
          </RoundedBox>
          <RoundedBox
            args={[1, 0.06, 0.05]}
            radius={0.015}
            smoothness={3}
            position={[0, 0.11, -(BUCKLE_FRAME.thickness * 0.5 + 0.02)]}
          >
            <meshStandardMaterial
              color={WATCH_DEFAULT_COLORS.buckle}
              metalness={0.72}
              roughness={0.28}
            />
          </RoundedBox>
          <RoundedBox
            args={[1, 0.06, 0.05]}
            radius={0.015}
            smoothness={3}
            position={[0, -0.11, -(BUCKLE_FRAME.thickness * 0.5 + 0.02)]}
          >
            <meshStandardMaterial
              color={WATCH_DEFAULT_COLORS.buckle}
              metalness={0.72}
              roughness={0.28}
            />
          </RoundedBox>
          <RoundedBox
            args={[1, 0.06, 0.045]}
            radius={0.012}
            smoothness={3}
            position={[0, -0.11, BUCKLE_FRAME.thickness * 0.5 + 0.018]}
          >
            <meshStandardMaterial
              color={WATCH_DEFAULT_COLORS.buckle}
              metalness={0.72}
              roughness={0.28}
            />
          </RoundedBox>
          <RoundedBox
            args={[0.055, 0.26, 0.032]}
            radius={0.01}
            smoothness={2}
            position={[0, 0.01, -(BUCKLE_FRAME.thickness * 0.5 + 0.036)]}
          >
            <meshStandardMaterial
              color={WATCH_DEFAULT_COLORS.lugPin}
              metalness={0.85}
              roughness={0.24}
            />
          </RoundedBox>
        </group>
      </group>
    </group>
  );
}
