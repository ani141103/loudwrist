"use client";

import { useEffect, useRef } from "react";
import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  WATCH_DEFAULT_COLORS,
  WATCH_PART_POSES,
  WATCH_PARTS,
} from "@/lib/config";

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

function drawClockFace(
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

  // Pitch-black OLED background
  ctx.fillStyle = "#0a0a0a";
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  // Outer graphic frame
  ctx.strokeStyle = "#262626";
  ctx.lineWidth = 6;
  drawRoundedRect(ctx, 18, 18, CANVAS_WIDTH - 36, CANVAS_HEIGHT - 36, 40);
  ctx.stroke();

  // Top flat color-block header bar
  ctx.fillStyle = "#ff4d00";
  drawRoundedRect(ctx, 36, 38, CANVAS_WIDTH - 72, 68, 12);
  ctx.fill();

  ctx.fillStyle = "#0a0a0a";
  ctx.font = `800 34px ${displayFont}`;
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillText("LW-01", 56, 74);

  // Live pulse dot
  ctx.fillStyle = pulseOn ? "#0a0a0a" : "#ff4d00";
  ctx.beginPath();
  ctx.arc(CANVAS_WIDTH - 70, 72, 10, 0, Math.PI * 2);
  ctx.fill();

  // Date row
  ctx.fillStyle = "#d9ff00";
  ctx.font = `700 28px ${bodyFont}`;
  ctx.textAlign = "left";
  ctx.fillText(`${weekday}  ${monthDay}`, 40, 148);

  // Huge condensed hours & minutes
  ctx.fillStyle = "#f4f1ea";
  ctx.font = `900 176px ${displayFont}`;
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";
  ctx.fillText(hours, 40, 342);
  ctx.fillText(minutes, 40, 504);

  // Right-side seconds block
  ctx.fillStyle = "#d9ff00";
  drawRoundedRect(ctx, 286, 376, 190, 128, 14);
  ctx.fill();

  ctx.fillStyle = "#0a0a0a";
  ctx.font = `900 94px ${displayFont}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(`:${seconds}`, 381, 444);

  // Bottom bar accent
  ctx.fillStyle = "#1b1d21";
  drawRoundedRect(ctx, 36, 536, CANVAS_WIDTH - 72, 46, 10);
  ctx.fill();

  ctx.fillStyle = "#f4f1ea";
  ctx.font = `700 20px ${bodyFont}`;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText("CHRONO // SYNCED", 54, 560);
}

export function WatchScreen() {
  const materialRef = useRef<THREE.MeshBasicMaterial | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const textureRef = useRef<THREE.CanvasTexture | null>(null);
  const displayFontRef = useRef<string>(FALLBACK_DISPLAY_FONT);
  const bodyFontRef = useRef<string>(FALLBACK_BODY_FONT);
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

      drawClockFace(ctx, displayFontRef.current, bodyFontRef.current);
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

  useFrame(() => {
    const canvas = canvasRef.current;
    const texture = textureRef.current;
    if (!canvas || !texture) return;

    const currentSecond = Math.floor(Date.now() / 1000);
    if (currentSecond === lastSecondRef.current) return;
    lastSecondRef.current = currentSecond;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    drawClockFace(ctx, displayFontRef.current, bodyFontRef.current);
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
