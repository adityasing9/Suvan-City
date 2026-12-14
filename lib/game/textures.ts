import * as THREE from 'three';

export interface WorldTextures {
  roadStraight: THREE.CanvasTexture;
  roadIntersection: THREE.CanvasTexture;
  sidewalk: THREE.CanvasTexture;
  sand: THREE.CanvasTexture;
  grass: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  stuntRamp: THREE.CanvasTexture;
  facades: THREE.CanvasTexture[];
  facadeEmissive: THREE.CanvasTexture;
  signSanPalma: THREE.CanvasTexture;
  signPayNSpray: THREE.CanvasTexture;
  dispose: () => void;
}

function finalizeColorTex(
  canvas: HTMLCanvasElement,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.needsUpdate = true;
  return tex;
}

function createRoadStraightTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Sun-baked California asphalt
  ctx.fillStyle = '#2d2c2e';
  ctx.fillRect(0, 0, 512, 512);

  // Asphalt aggregate speckle
  for (let i = 0; i < 6500; i++) {
    const x = (i * 73) % 512;
    const y = ((i * 197) + Math.floor(i / 7) * 31) % 512;
    const shade = 36 + (i % 24);
    ctx.fillStyle = `rgb(${shade},${shade},${shade + 2})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Subtle tire wear tracks
  ctx.fillStyle = 'rgba(18,17,19,0.28)';
  ctx.fillRect(105, 0, 56, 512);
  ctx.fillRect(351, 0, 56, 512);

  // Concrete curb edges
  ctx.fillStyle = '#8b8378';
  ctx.fillRect(0, 0, 26, 512);
  ctx.fillRect(486, 0, 26, 512);

  // Outer white shoulder lines
  ctx.fillStyle = '#e5dfd3';
  ctx.fillRect(34, 0, 8, 512);
  ctx.fillRect(470, 0, 8, 512);

  // Double amber-yellow centerline
  ctx.fillStyle = '#e4a732';
  ctx.fillRect(246, 0, 7, 512);
  ctx.fillRect(259, 0, 7, 512);

  // Subtle lane dashes
  ctx.fillStyle = 'rgba(235,230,218,0.65)';
  for (let y = 20; y < 512; y += 96) {
    ctx.fillRect(142, y, 5, 44);
    ctx.fillRect(365, y, 5, 44);
  }

  return finalizeColorTex(canvas, anisotropy, 1, 1);
}

function createRoadIntersectionTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#2d2c2e';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 4500; i++) {
    const x = (i * 89) % 512;
    const y = (i * 151) % 512;
    const shade = 38 + (i % 22);
    ctx.fillStyle = `rgb(${shade},${shade},${shade + 2})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Zebra crosswalk bars on all 4 sides
  ctx.fillStyle = '#ddd6c7';
  for (let p = 64; p <= 448; p += 44) {
    ctx.fillRect(p - 12, 22, 24, 52);
    ctx.fillRect(p - 12, 438, 24, 52);
    ctx.fillRect(22, p - 12, 52, 24);
    ctx.fillRect(438, p - 12, 52, 24);
  }

  return finalizeColorTex(canvas, anisotropy, 1, 1);
}

function createSidewalkTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#b9ae9c';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 2000; i++) {
    const x = (i * 53) % 256;
    const y = (i * 113) % 256;
    const v = 168 + (i % 24);
    ctx.fillStyle = `rgb(${v},${v - 9},${v - 20})`;
    ctx.fillRect(x, y, 2, 2);
  }

  ctx.strokeStyle = 'rgba(72,62,52,0.45)';
  ctx.lineWidth = 2;
  for (let p = 0; p <= 256; p += 64) {
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, 256);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(256, p);
    ctx.stroke();
  }

  return finalizeColorTex(canvas, anisotropy, 4, 4);
}

function createSandTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#dfc18e';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 3600; i++) {
    const x = (i * 67) % 256;
    const y = (i * 139) % 256;
    const delta = (i % 19) - 9;
    ctx.fillStyle = `rgb(${223 + delta},${192 + delta},${140 + delta})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Subtle wind ripples
  ctx.strokeStyle = 'rgba(186,150,96,0.22)';
  ctx.lineWidth = 3;
  for (let y = 16; y < 256; y += 28) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(85, y + 6, 170, y - 6, 256, y);
    ctx.stroke();
  }

  return finalizeColorTex(canvas, anisotropy, 16, 16);
}

function createGrassTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  // Sun-warmed SoCal dry sage & lawn olive
  ctx.fillStyle = '#75824b';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 4200; i++) {
    const x = (i * 47) % 256;
    const y = (i * 101) % 256;
    const r = 104 + (i % 34);
    const g = 118 + (i % 30);
    const b = 64 + (i % 20);
    ctx.fillStyle = `rgb(${r},${g},${b})`;
    ctx.fillRect(x, y, 3, 2);
  }

  return finalizeColorTex(canvas, anisotropy, 24, 24);
}

function createContactShadowTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(64, 64, 12, 64, 64, 60);
  grad.addColorStop(0, 'rgba(8, 5, 3, 0.78)');
  grad.addColorStop(0.55, 'rgba(10, 6, 4, 0.42)');
  grad.addColorStop(1, 'rgba(10, 6, 4, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createStuntRampTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#47433e';
  ctx.fillRect(0, 0, 256, 256);

  // Hazard chevrons on ramp deck
  ctx.fillStyle = '#eab308';
  for (let y = 0; y < 256; y += 48) {
    ctx.fillRect(0, y, 24, 24);
    ctx.fillRect(232, y, 24, 24);
  }
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.moveTo(128, 28);
  ctx.lineTo(188, 96);
  ctx.lineTo(156, 96);
  ctx.lineTo(156, 224);
  ctx.lineTo(100, 224);
  ctx.lineTo(100, 96);
  ctx.lineTo(68, 96);
  ctx.closePath();
  ctx.fill();

  return finalizeColorTex(canvas, anisotropy, 1, 1);
}

function createBuildingFacade(
  baseHex: string,
  trimHex: string,
  windowHex: string,
  cols: number,
  rows: number,
  anisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 512);

  // Horizontal architectural ledges
  const rowH = 512 / rows;
  const colW = 256 / cols;

  for (let r = 0; r < rows; r++) {
    ctx.fillStyle = trimHex;
    ctx.fillRect(0, r * rowH, 256, 4);

    for (let c = 0; c < cols; c++) {
      const wx = c * colW + 8;
      const wy = r * rowH + 10;
      const ww = colW - 16;
      const wh = rowH - 18;

      // Subtle variation per window pane
      const hash = (r * 31 + c * 17) % 10;
      ctx.fillStyle = hash === 0 ? '#f6d592' : hash === 1 ? '#526576' : windowHex;
      ctx.fillRect(wx, wy, ww, wh);

      // Sun reflection diagonal gleam
      ctx.fillStyle = 'rgba(255,244,218,0.16)';
      ctx.fillRect(wx, wy, ww, wh * 0.35);
    }
  }

  return finalizeColorTex(canvas, anisotropy, 1, 1);
}

function createFacadeEmissive(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, 256, 512);

  const cols = 4;
  const rows = 8;
  const rowH = 512 / rows;
  const colW = 256 / cols;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const hash = (r * 23 + c * 41) % 7;
      if (hash < 3) {
        ctx.fillStyle = hash === 0 ? '#ffcf7d' : '#ffdca6';
        ctx.fillRect(c * colW + 9, r * rowH + 11, colW - 18, rowH - 20);
      }
    }
  }

  return finalizeColorTex(canvas, anisotropy, 1, 1);
}

export function createSignTexture(
  text: string,
  bg: string,
  fg: string,
  accent: string,
  anisotropy = 4,
  fontPx = 64
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 128);

  ctx.strokeStyle = accent;
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 496, 112);

  ctx.fillStyle = fg;
  ctx.font = `800 ${fontPx}px "Barlow Condensed", Impact, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, 68);

  const tex = finalizeColorTex(canvas, anisotropy, 1, 1);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

export function createWorldTextures(maxAnisotropy: number): WorldTextures {
  const aniso = Math.max(1, Math.min(maxAnisotropy, 8));

  const roadStraight = createRoadStraightTexture(aniso);
  const roadIntersection = createRoadIntersectionTexture(aniso);
  const sidewalk = createSidewalkTexture(aniso);
  const sand = createSandTexture(aniso);
  const grass = createGrassTexture(aniso);
  const contactShadow = createContactShadowTexture(aniso);
  const stuntRamp = createStuntRampTexture(aniso);

  const facades = [
    createBuildingFacade('#c7b39b', '#9a846c', '#2b3d4f', 4, 8, aniso), // Warm sandstone tower
    createBuildingFacade('#6c7a86', '#4a5560', '#243442', 5, 10, aniso), // Downtown steel-glass
    createBuildingFacade('#d4a373', '#a6764c', '#3b322c', 4, 6, aniso), // Sunset terracotta
    createBuildingFacade('#9bb09d', '#6e8370', '#2d3b32', 3, 5, aniso), // Grove sage apartments
    createBuildingFacade('#d9c9b2', '#aa967b', '#304352', 4, 7, aniso), // Beachfront art-deco
  ];
  const facadeEmissive = createFacadeEmissive(aniso);
  const signSanPalma = createSignTexture('SUVAN CITY', '#f5f0e6', '#1c1917', '#d97706', aniso);
  const signPayNSpray = createSignTexture("PAY 'N' SPRAY", '#0f2b36', '#5eead4', '#f59e0b', aniso);

  return {
    roadStraight,
    roadIntersection,
    sidewalk,
    sand,
    grass,
    contactShadow,
    stuntRamp,
    facades,
    facadeEmissive,
    signSanPalma,
    signPayNSpray,
    dispose() {
      roadStraight.dispose();
      roadIntersection.dispose();
      sidewalk.dispose();
      sand.dispose();
      grass.dispose();
      contactShadow.dispose();
      stuntRamp.dispose();
      facades.forEach((f) => f.dispose());
      facadeEmissive.dispose();
      signSanPalma.dispose();
      signPayNSpray.dispose();
    },
  };
}
