import * as THREE from "three";

function createPrng(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function finalizeBumpTexture(
  canvas: HTMLCanvasElement,
  repeatX: number,
  repeatY: number,
): THREE.CanvasTexture {
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeatX, repeatY);
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

export function createBrushedMetalBumpTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const rand = createPrng(101);
    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y += 1) {
      const shade = Math.floor(108 + rand() * 42);
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.fillRect(0, y, size, 1);
    }
    for (let i = 0; i < 320; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const len = 18 + rand() * 64;
      const shade = rand() > 0.5 ? 168 : 92;
      ctx.fillStyle = `rgba(${shade},${shade},${shade},0.35)`;
      ctx.fillRect(x, y, len, 1);
    }
  }
  return finalizeBumpTexture(canvas, 2, 2);
}

export function createMatteBeadBumpTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const rand = createPrng(202);
    const img = ctx.createImageData(size, size);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = Math.floor(110 + rand() * 38);
      img.data[i] = v;
      img.data[i + 1] = v;
      img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  return finalizeBumpTexture(canvas, 3, 3);
}

export function createSiliconeBumpTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const rand = createPrng(303);
    const img = ctx.createImageData(size, size);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = Math.floor(122 + rand() * 14);
      img.data[i] = v;
      img.data[i + 1] = v;
      img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  return finalizeBumpTexture(canvas, 4, 8);
}

export function createWovenBumpTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#5a5a5a";
    ctx.fillRect(0, 0, size, size);
    const step = 16;
    for (let row = 0; row < size / step; row++) {
      for (let col = 0; col < size / step; col++) {
        const x = col * step;
        const y = row * step;
        const horizontal = (row + col) % 2 === 0;
        if (horizontal) {
          ctx.fillStyle = "#d8d8d8";
          ctx.fillRect(x + 1, y + 3, step - 2, step - 6);
          ctx.fillStyle = "#8f8f8f";
          ctx.fillRect(x + 2, y + 5, step - 4, step - 10);
        } else {
          ctx.fillStyle = "#c8c8c8";
          ctx.fillRect(x + 3, y + 1, step - 6, step - 2);
          ctx.fillStyle = "#858585";
          ctx.fillRect(x + 5, y + 2, step - 10, step - 4);
        }
      }
    }
  }
  return finalizeBumpTexture(canvas, 5, 11);
}

export function createLeatherBumpTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const rand = createPrng(404);
    ctx.fillStyle = "#525252";
    ctx.fillRect(0, 0, size, size);
    const cells = 12;
    const cellSize = size / cells;
    for (let gy = 0; gy < cells; gy++) {
      for (let gx = 0; gx < cells; gx++) {
        const cx = (gx + 0.25 + rand() * 0.5) * cellSize;
        const cy = (gy + 0.25 + rand() * 0.5) * cellSize;
        const r = cellSize * (0.34 + rand() * 0.22);
        for (const ox of [-size, 0, size]) {
          for (const oy of [-size, 0, size]) {
            const px = cx + ox;
            const py = cy + oy;
            if (px < -r || px > size + r || py < -r || py > size + r) continue;
            const grad = ctx.createRadialGradient(px, py, r * 0.1, px, py, r);
            grad.addColorStop(0, "#ededed");
            grad.addColorStop(0.72, "#a8a8a8");
            grad.addColorStop(1, "#454545");
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(px, py, r, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    }
  }
  return finalizeBumpTexture(canvas, 3, 6);
}

export function createSoftBlobShadowTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const center = size / 2;
    const grad = ctx.createRadialGradient(
      center,
      center,
      size * 0.04,
      center,
      center,
      center,
    );
    grad.addColorStop(0, "rgba(10, 10, 10, 0.5)");
    grad.addColorStop(0.42, "rgba(10, 10, 10, 0.24)");
    grad.addColorStop(0.75, "rgba(10, 10, 10, 0.06)");
    grad.addColorStop(1, "rgba(10, 10, 10, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}
