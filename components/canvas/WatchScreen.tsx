"use client";

import { useEffect, useRef } from "react";
import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  WATCH_DEFAULT_COLORS,
  WATCH_PART_POSES,
  WATCH_PARTS,
  type WatchFaceId,
} from "@/lib/config";
import { useWatchStore } from "@/store/useWatchStore";

const CANVAS_WIDTH = 512;
const CANVAS_HEIGHT = 624;
const FALLBACK_DISPLAY_FONT =
  '"Barlow Condensed", "Arial Narrow", Impact, sans-serif';
const FALLBACK_BODY_FONT = '"Inter", system-ui, sans-serif';

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
  ctx.closePath();
}

function drawChronoFace(
  ctx: CanvasRenderingContext2D,
  displayFont: string,
  bodyFont: string,
) {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  const seconds = String(now.getSeconds()).padStart(2, "0");
  const weekday = now
    .toLocaleDateString("en-US", { weekday: "short" })
    .toUpperCase();
  const monthDay = now
    .toLocaleDateString("en-US", { month: "short", day: "2-digit" })
    .toUpperCase();
  const pulseOn = now.getSeconds() % 2 === 0;

  ctx.fillStyle = "#0a0a0a";
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  ctx.strokeStyle = "#262626";
  ctx.lineWidth = 6;
  drawRoundedRect(ctx, 18, 18, CANVAS_WIDTH - 36, CANVAS_HEIGHT - 36, 40);
  ctx.stroke();

  ctx.fillStyle = "#ff4d00";
  drawRoundedRect(ctx, 36, 38, CANVAS_WIDTH - 72, 68, 12);
  ctx.fill();

  ctx.fillStyle = "#0a0a0a";
  ctx.font = `800 34px ${displayFont}`;
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillText("LW-01", 56, 74);

  ctx.fillStyle = pulseOn ? "#0a0a0a" : "#ff4d00";
  ctx.beginPath();
  ctx.arc(CANVAS_WIDTH - 70, 72, 10, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#d9ff00";
  ctx.font = `700 28px ${bodyFont}`;
  ctx.textAlign = "left";
  ctx.fillText(`${weekday}  ${monthDay}`, 40, 148);

  ctx.fillStyle = "#f4f1ea";
  ctx.font = `900 176px ${displayFont}`;
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";
  ctx.fillText(hours, 40, 342);
  ctx.fillText(minutes, 40, 504);

  ctx.fillStyle = "#d9ff00";
  drawRoundedRect(ctx, 286, 376, 190, 128, 14);
  ctx.fill();

  ctx.fillStyle = "#0a0a0a";
  ctx.font = `900 94px ${displayFont}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(`:${seconds}`, 381, 444);

  ctx.fillStyle = "#1b1d21";
  drawRoundedRect(ctx, 36, 536, CANVAS_WIDTH - 72, 46, 10);
  ctx.fill();

  ctx.fillStyle = "#f4f1ea";
  ctx.font = `700 20px ${bodyFont}`;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText("CHRONO // SYNCED", 54, 560);
}

function drawVoltMatrixFace(
  ctx: CanvasRenderingContext2D,
  displayFont: string,
  bodyFont: string,
) {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  const secNum = now.getSeconds();
  const seconds = String(secNum).padStart(2, "0");
  const weekday = now
    .toLocaleDateString("en-US", { weekday: "short" })
    .toUpperCase();

  ctx.fillStyle = "#0a0a0a";
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  // Acid-lime outer border & grid lines
  ctx.strokeStyle = "#d9ff00";
  ctx.lineWidth = 6;
  drawRoundedRect(ctx, 22, 22, CANVAS_WIDTH - 44, CANVAS_HEIGHT - 44, 34);
  ctx.stroke();

  ctx.fillStyle = "#d9ff00";
  drawRoundedRect(ctx, 38, 40, CANVAS_WIDTH - 76, 70, 10);
  ctx.fill();

  ctx.fillStyle = "#0a0a0a";
  ctx.font = `900 36px ${displayFont}`;
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillText("VOLT // 01", 56, 76);

  ctx.font = `700 26px ${bodyFont}`;
  ctx.textAlign = "right";
  ctx.fillText(weekday, CANVAS_WIDTH - 56, 76);

  // Split giant horizontal time blocks
  ctx.fillStyle = "#d9ff00";
  ctx.font = `900 218px ${displayFont}`;
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "center";
  ctx.fillText(`${hours}:${minutes}`, CANVAS_WIDTH / 2, 336);

  // Cyan seconds telemetry bar
  ctx.fillStyle = "#161a1d";
  drawRoundedRect(ctx, 38, 378, CANVAS_WIDTH - 76, 118, 12);
  ctx.fill();
  ctx.strokeStyle = "#00e5ff";
  ctx.lineWidth = 4;
  ctx.stroke();

  const progressWidth = ((CANVAS_WIDTH - 108) * (secNum + 1)) / 60;
  ctx.fillStyle = "#00e5ff";
  drawRoundedRect(ctx, 54, 456, progressWidth, 22, 6);
  ctx.fill();

  ctx.fillStyle = "#f4f1ea";
  ctx.font = `800 54px ${displayFont}`;
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillText(`SEC ${seconds}`, 56, 418);

  ctx.fillStyle = "#d9ff00";
  ctx.font = `700 22px ${bodyFont}`;
  ctx.textAlign = "right";
  ctx.fillText("100% PWR", CANVAS_WIDTH - 56, 418);

  ctx.fillStyle = "#f4f1ea";
  ctx.font = `700 20px ${bodyFont}`;
  ctx.textAlign = "center";
  ctx.fillText("MATRIX // LW-01 STREET", CANVAS_WIDTH / 2, 548);
}

function drawMonoGridFace(
  ctx: CanvasRenderingContext2D,
  displayFont: string,
  bodyFont: string,
) {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  const seconds = String(now.getSeconds()).padStart(2, "0");
  const monthDay = now
    .toLocaleDateString("en-US", { month: "short", day: "2-digit" })
    .toUpperCase();

  ctx.fillStyle = "#f4f1ea";
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  ctx.strokeStyle = "#0a0a0a";
  ctx.lineWidth = 8;
  drawRoundedRect(ctx, 20, 20, CANVAS_WIDTH - 40, CANVAS_HEIGHT - 40, 32);
  ctx.stroke();

  // Top black bar
  ctx.fillStyle = "#0a0a0a";
  ctx.fillRect(24, 24, CANVAS_WIDTH - 48, 86);

  ctx.fillStyle = "#f4f1ea";
  ctx.font = `900 36px ${displayFont}`;
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillText("SPEC // LW-01", 44, 68);

  ctx.fillStyle = "#ff4d00";
  ctx.font = `700 26px ${bodyFont}`;
  ctx.textAlign = "right";
  ctx.fillText(monthDay, CANVAS_WIDTH - 44, 68);

  // Brutalist grid divider
  ctx.fillStyle = "#0a0a0a";
  ctx.fillRect(24, 340, CANVAS_WIDTH - 48, 8);
  ctx.fillRect(284, 344, 8, 256);

  ctx.fillStyle = "#0a0a0a";
  ctx.font = `900 198px ${displayFont}`;
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";
  ctx.fillText(hours, 44, 314);
  ctx.fillText(minutes, 44, 548);

  // Bottom-right orange seconds block
  ctx.fillStyle = "#ff4d00";
  ctx.fillRect(292, 348, CANVAS_WIDTH - 316, 152);

  ctx.fillStyle = "#0a0a0a";
  ctx.font = `900 96px ${displayFont}`;
  ctx.textBaseline = "middle";
  ctx.textAlign = "center";
  ctx.fillText(seconds, 292 + (CANVAS_WIDTH - 316) / 2, 424);

  ctx.fillStyle = "#0a0a0a";
  ctx.font = `700 22px ${bodyFont}`;
  ctx.fillText("24H", 292 + (CANVAS_WIDTH - 316) / 2, 548);
}

function drawClockFace(
  ctx: CanvasRenderingContext2D,
  displayFont: string,
  bodyFont: string,
  faceId: WatchFaceId,
) {
  switch (faceId) {
    case "voltMatrix":
      drawVoltMatrixFace(ctx, displayFont, bodyFont);
      break;
    case "monoGrid":
      drawMonoGridFace(ctx, displayFont, bodyFont);
      break;
    case "chrono":
    default:
      drawChronoFace(ctx, displayFont, bodyFont);
      break;
  }
}

export function WatchScreen() {
  const watchFace = useWatchStore((state) => state.watchFace);
  const materialRef = useRef<THREE.MeshBasicMaterial | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const textureRef = useRef<THREE.CanvasTexture | null>(null);
  const displayFontRef = useRef<string>(FALLBACK_DISPLAY_FONT);
  const bodyFontRef = useRef<string>(FALLBACK_BODY_FONT);
  const watchFaceRef = useRef<WatchFaceId>(watchFace);
  const lastSecondRef = useRef<number>(-1);

  useEffect(() => {
    let disposed = false;

    const offscreen = document.createElement("canvas");
    offscreen.width = CANVAS_WIDTH;
    offscreen.height = CANVAS_HEIGHT;
    const ctx = offscreen.getContext("2d");
    if (!ctx) return;

    const texture = new THREE.CanvasTexture(offscreen);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;

    canvasRef.current = offscreen;
    textureRef.current = texture;

    const material = materialRef.current;
    if (material) {
      material.map = texture;
      material.needsUpdate = true;
    }

    const resolveFontsAndDraw = () => {
      const styles = getComputedStyle(document.documentElement);
      const displayToken = styles
        .getPropertyValue("--font-barlow-condensed")
        .trim();
      const bodyToken = styles.getPropertyValue("--font-inter").trim();

      if (displayToken) {
        displayFontRef.current = `${displayToken}, "Arial Narrow", Impact, sans-serif`;
      }
      if (bodyToken) {
        bodyFontRef.current = `${bodyToken}, system-ui, sans-serif`;
      }

      drawClockFace(
        ctx,
        displayFontRef.current,
        bodyFontRef.current,
        watchFaceRef.current,
      );
      texture.needsUpdate = true;
    };

    resolveFontsAndDraw();

    if ("fonts" in document) {
      document.fonts.ready.then(() => {
        if (!disposed) {
          resolveFontsAndDraw();
        }
      });
    }

    return () => {
      disposed = true;
      if (material) {
        material.map = null;
      }
      texture.dispose();
      textureRef.current = null;
      canvasRef.current = null;
    };
  }, []);

  useEffect(() => {
    watchFaceRef.current = watchFace;
    const canvas = canvasRef.current;
    const texture = textureRef.current;
    if (!canvas || !texture) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    drawClockFace(ctx, displayFontRef.current, bodyFontRef.current, watchFace);
    texture.needsUpdate = true;
  }, [watchFace]);

  useFrame(() => {
    const canvas = canvasRef.current;
    const texture = textureRef.current;
    if (!canvas || !texture) return;

    const currentSecond = Math.floor(Date.now() / 1000);
    if (currentSecond === lastSecondRef.current) return;
    lastSecondRef.current = currentSecond;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    drawClockFace(
      ctx,
      displayFontRef.current,
      bodyFontRef.current,
      watchFaceRef.current,
    );
    texture.needsUpdate = true;
  });

  return (
    <group
      name={WATCH_PARTS.screen}
      position={WATCH_PART_POSES.screen.position}
    >
      <RoundedBox args={[1.28, 1.56, 0.036]} radius={0.016} smoothness={4}>
        <meshStandardMaterial
          color={WATCH_DEFAULT_COLORS.screenBacking}
          roughness={0.45}
          metalness={0.1}
        />
      </RoundedBox>
      <mesh position={[0, 0, 0.02]}>
        <planeGeometry args={[1.18, 1.44]} />
        <meshBasicMaterial ref={materialRef} toneMapped={false} />
      </mesh>
    </group>
  );
}
