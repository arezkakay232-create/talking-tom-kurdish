import * as THREE from 'three';

function finalizeColorTexture(canvas: HTMLCanvasElement, maxAniso: number, repeatX = 1, repeatY = 1): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

function finalizeDataTexture(canvas: HTMLCanvasElement, maxAniso: number, repeatX = 1, repeatY = 1): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = maxAniso;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

/** Authentic Kurdistan Flag with 21-ray Golden Sun (Ala Rengîn) */
export function createKurdistanFlagTexture(maxAniso: number): THREE.CanvasTexture {
  const w = 1024;
  const h = 680;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const band = h / 3;
  ctx.fillStyle = '#d91e2a';
  ctx.fillRect(0, 0, w, band);

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, band, w, band);

  ctx.fillStyle = '#1f8a3b';
  ctx.fillRect(0, band * 2, w, band + 2);

  // 21-ray Sun emblem
  const cx = w / 2;
  const cy = h / 2;
  const innerR = h * 0.115;
  const outerR = h * 0.235;
  const rays = 21;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = '#f6b800';
  ctx.beginPath();
  for (let i = 0; i < rays * 2; i++) {
    const angle = (i * Math.PI) / rays - Math.PI / 2;
    const r = i % 2 === 0 ? outerR : innerR;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.arc(0, 0, innerR * 0.96, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Subtle woven silk sheen lines
  ctx.fillStyle = 'rgba(255,255,255,0.03)';
  for (let y = 0; y < h; y += 4) {
    ctx.fillRect(0, y, w, 1);
  }

  return finalizeColorTexture(canvas, maxAniso);
}

/** Rich Kurdish Kilim Carpet Texture */
export function createKurdishRugTexture(maxAniso: number): THREE.CanvasTexture {
  const w = 1024;
  const h = 768;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Outer crimson border
  ctx.fillStyle = '#7f1d1d';
  ctx.fillRect(0, 0, w, h);

  // Gold & ivory border frames
  ctx.strokeStyle = '#d97706';
  ctx.lineWidth = 20;
  ctx.strokeRect(28, 28, w - 56, h - 56);

  ctx.strokeStyle = '#fef3c7';
  ctx.lineWidth = 6;
  ctx.strokeRect(48, 48, w - 96, h - 96);

  // Inner deep indigo field
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(66, 66, w - 132, h - 132);

  // Geometric border motifs
  const drawDiamond = (cx: number, cy: number, rx: number, ry: number, color: string) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(cx, cy - ry);
    ctx.lineTo(cx + rx, cy);
    ctx.lineTo(cx, cy + ry);
    ctx.lineTo(cx - rx, cy);
    ctx.closePath();
    ctx.fill();
  };

  for (let x = 90; x <= w - 90; x += 56) {
    drawDiamond(x, 30, 14, 14, '#fef3c7');
    drawDiamond(x, h - 30, 14, 14, '#fef3c7');
  }
  for (let y = 90; y <= h - 90; y += 56) {
    drawDiamond(30, y, 14, 14, '#fef3c7');
    drawDiamond(w - 30, y, 14, 14, '#fef3c7');
  }

  // Central triple Kurdish medallions
  const centers = [w * 0.27, w * 0.5, w * 0.73];
  centers.forEach((cx, idx) => {
    const cy = h / 2;
    const scale = idx === 1 ? 1.18 : 0.86;
    drawDiamond(cx, cy, 130 * scale, 180 * scale, '#991b1b');
    drawDiamond(cx, cy, 102 * scale, 142 * scale, '#d97706');
    drawDiamond(cx, cy, 74 * scale, 102 * scale, '#fef3c7');
    drawDiamond(cx, cy, 46 * scale, 64 * scale, '#0f766e');
    drawDiamond(cx, cy, 22 * scale, 30 * scale, '#f59e0b');
  });

  // Woven yarn grain
  for (let i = 0; i < 6500; i++) {
    const x = Math.random() * w;
    const y = Math.random() * h;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.07)';
    ctx.fillRect(x, y, 3, 2);
  }

  return finalizeColorTexture(canvas, maxAniso);
}

/** Ornate Kurdish Cushion / Bolster Brocade */
export function createKurdishCushionTexture(maxAniso: number, baseColor = '#881337'): THREE.CanvasTexture {
  const s = 512;
  const canvas = document.createElement('canvas');
  canvas.width = s;
  canvas.height = s;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, s, s);

  const step = 64;
  for (let y = 0; y < s; y += step) {
    for (let x = 0; x < s; x += step) {
      const cx = x + step / 2;
      const cy = y + step / 2;
      ctx.strokeStyle = '#eab308';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 22);
      ctx.lineTo(cx + 22, cy);
      ctx.lineTo(cx, cy + 22);
      ctx.lineTo(cx - 22, cy);
      ctx.closePath();
      ctx.stroke();

      ctx.fillStyle = '#fde68a';
      ctx.beginPath();
      ctx.arc(cx, cy, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  return finalizeColorTexture(canvas, maxAniso, 2, 1);
}

/** Warm Hardwood Floor Texture */
export function createWoodFloorTexture(maxAniso: number): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const w = 1024;
  const h = 1024;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = w;
  colorCanvas.height = h;
  const ctx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bCtx = bumpCanvas.getContext('2d')!;

  ctx.fillStyle = '#6f482b';
  ctx.fillRect(0, 0, w, h);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, w, h);

  const plankH = 128;
  for (let row = 0; row < h / plankH; row++) {
    const y = row * plankH;
    const offset = (row % 2) * 256;
    for (let col = -1; col < 3; col++) {
      const x = col * 512 + offset;
      const shade = (Math.random() - 0.5) * 22;
      ctx.fillStyle = `rgb(${112 + shade}, ${72 + shade * 0.7}, ${42 + shade * 0.4})`;
      ctx.fillRect(x, y, 512, plankH);

      // Wood grain streaks
      for (let g = 0; g < 38; g++) {
        const gy = y + Math.random() * plankH;
        ctx.fillStyle = Math.random() > 0.5 ? 'rgba(40,20,8,0.16)' : 'rgba(180,125,80,0.09)';
        ctx.fillRect(x, gy, 512, 1 + Math.random() * 2.5);
        bCtx.fillStyle = 'rgba(105,105,105,0.4)';
        bCtx.fillRect(x, gy, 512, 1.5);
      }

      // Plank seams
      ctx.strokeStyle = '#3b2110';
      ctx.lineWidth = 4;
      ctx.strokeRect(x, y, 512, plankH);
      bCtx.strokeStyle = '#1f1f1f';
      bCtx.lineWidth = 5;
      bCtx.strokeRect(x, y, 512, plankH);
    }
  }

  return {
    map: finalizeColorTexture(colorCanvas, maxAniso, 2, 2),
    bump: finalizeDataTexture(bumpCanvas, maxAniso, 2, 2),
  };
}

/** Warm Kurdish Stone & Plaster Wall Texture */
export function createStoneWallTexture(maxAniso: number): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const s = 512;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const ctx = c.getContext('2d')!;

  const b = document.createElement('canvas');
  b.width = s;
  b.height = s;
  const bCtx = b.getContext('2d')!;

  ctx.fillStyle = '#e7dcc8';
  ctx.fillRect(0, 0, s, s);
  bCtx.fillStyle = '#888888';
  bCtx.fillRect(0, 0, s, s);

  for (let i = 0; i < 4500; i++) {
    const x = Math.random() * s;
    const y = Math.random() * s;
    const r = 1 + Math.random() * 3;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(180,155,120,0.12)' : 'rgba(255,250,240,0.12)';
    ctx.fillRect(x, y, r, r);
    bCtx.fillStyle = Math.random() > 0.5 ? 'rgba(155,155,155,0.22)' : 'rgba(110,110,110,0.22)';
    bCtx.fillRect(x, y, r, r);
  }

  return {
    map: finalizeColorTexture(c, maxAniso, 2, 1),
    bump: finalizeDataTexture(b, maxAniso, 2, 1),
  };
}

/** Realistic Soft Tabby Cat Fur Texture + Bump Map */
export function createCatFurTextures(maxAniso: number): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const s = 512;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const ctx = c.getContext('2d')!;

  const b = document.createElement('canvas');
  b.width = s;
  b.height = s;
  const bCtx = b.getContext('2d')!;

  // Warm grey-taupe cat fur base
  const grad = ctx.createLinearGradient(0, 0, 0, s);
  grad.addColorStop(0, '#969ba3');
  grad.addColorStop(0.55, '#858a93');
  grad.addColorStop(1, '#757a82');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, s, s);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, s, s);

  // Subtle soft tabby stripes
  ctx.fillStyle = 'rgba(58, 62, 70, 0.34)';
  for (let y = 30; y < s; y += 64) {
    ctx.beginPath();
    ctx.ellipse(s * 0.25, y, 70, 12, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(s * 0.75, y + 14, 70, 12, -0.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fine fur hair strokes for realism
  for (let i = 0; i < 14000; i++) {
    const x = Math.random() * s;
    const y = Math.random() * s;
    const len = 6 + Math.random() * 10;
    const light = Math.random() > 0.45;
    ctx.strokeStyle = light ? 'rgba(225,228,234,0.18)' : 'rgba(48,52,58,0.18)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (Math.random() - 0.5) * 2.5, y + len);
    ctx.stroke();

    bCtx.strokeStyle = light ? 'rgba(205,205,205,0.35)' : 'rgba(60,60,60,0.35)';
    bCtx.beginPath();
    bCtx.moveTo(x, y);
    bCtx.lineTo(x, y + len);
    bCtx.stroke();
  }

  return {
    map: finalizeColorTexture(c, maxAniso),
    bump: finalizeDataTexture(b, maxAniso),
  };
}

/** Expressive Cat Eye Texture (Vibrant Emerald-Gold Iris + Glossy Pupil) */
export function createCatEyeTexture(maxAniso: number): THREE.CanvasTexture {
  const s = 512;
  const canvas = document.createElement('canvas');
  canvas.width = s;
  canvas.height = s;
  const ctx = canvas.getContext('2d')!;

  // Clean sclera
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, s, s);

  const cx = s / 2;
  const cy = s / 2;
  const irisR = s * 0.36;

  // Outer limbal ring
  ctx.fillStyle = '#064e3b';
  ctx.beginPath();
  ctx.arc(cx, cy, irisR, 0, Math.PI * 2);
  ctx.fill();

  // Emerald -> Amber gradient iris
  const irisGrad = ctx.createRadialGradient(cx, cy, irisR * 0.2, cx, cy, irisR * 0.94);
  irisGrad.addColorStop(0, '#facc15');
  irisGrad.addColorStop(0.35, '#22c55e');
  irisGrad.addColorStop(0.85, '#15803d');
  irisGrad.addColorStop(1, '#065f46');
  ctx.fillStyle = irisGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, irisR * 0.93, 0, Math.PI * 2);
  ctx.fill();

  // Radial iris fibers
  for (let i = 0; i < 90; i++) {
    const a = (i / 90) * Math.PI * 2;
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(254, 240, 138, 0.28)' : 'rgba(6, 78, 59, 0.28)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * irisR * 0.25, cy + Math.sin(a) * irisR * 0.25);
    ctx.lineTo(cx + Math.cos(a) * irisR * 0.88, cy + Math.sin(a) * irisR * 0.88);
    ctx.stroke();
  }

  // Cute large expressive dark pupil
  ctx.fillStyle = '#09090b';
  ctx.beginPath();
  ctx.ellipse(cx, cy, irisR * 0.44, irisR * 0.56, 0, 0, Math.PI * 2);
  ctx.fill();

  // Crisp studio catchlight sparkles
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(cx - irisR * 0.28, cy - irisR * 0.28, irisR * 0.16, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx + irisR * 0.22, cy + irisR * 0.25, irisR * 0.07, 0, Math.PI * 2);
  ctx.fill();

  return finalizeColorTexture(canvas, maxAniso);
}

/** Pishtên (Traditional Kurdish Sash) Woven Pattern */
export function createPishtenTexture(maxAniso: number, baseHex: number, trimHex: number): THREE.CanvasTexture {
  const s = 512;
  const canvas = document.createElement('canvas');
  canvas.width = s;
  canvas.height = s;
  const ctx = canvas.getContext('2d')!;

  const base = '#' + baseHex.toString(16).padStart(6, '0');
  const trim = '#' + trimHex.toString(16).padStart(6, '0');

  ctx.fillStyle = base;
  ctx.fillRect(0, 0, s, s);

  for (let y = 0; y < s; y += 32) {
    ctx.fillStyle = (y / 32) % 2 === 0 ? trim : 'rgba(255,255,255,0.22)';
    ctx.fillRect(0, y, s, 6);
  }
  for (let x = 0; x < s; x += 24) {
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    ctx.fillRect(x, 0, 2, s);
  }

  return finalizeColorTexture(canvas, maxAniso, 3, 1);
}

/** Checkered Jamana (Traditional Kurdish Scarf/Turban) */
export function createJamanaTexture(maxAniso: number): THREE.CanvasTexture {
  const s = 512;
  const canvas = document.createElement('canvas');
  canvas.width = s;
  canvas.height = s;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, s, s);

  const cell = 32;
  ctx.fillStyle = '#1e293b';
  for (let y = 0; y < s; y += cell) {
    for (let x = 0; x < s; x += cell) {
      if (((x / cell) + (y / cell)) % 2 === 0) {
        ctx.fillRect(x + 4, y + 4, cell - 8, cell - 8);
      } else {
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 6, y + 6, cell - 12, cell - 12);
      }
    }
  }
  return finalizeColorTexture(canvas, maxAniso, 2, 2);
}

/** Soft Radial Contact Shadow Plane Texture */
export function createContactShadowTexture(): THREE.CanvasTexture {
  const s = 256;
  const canvas = document.createElement('canvas');
  canvas.width = s;
  canvas.height = s;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(s / 2, s / 2, 10, s / 2, s / 2, s / 2);
  grad.addColorStop(0, 'rgba(12, 10, 9, 0.72)');
  grad.addColorStop(0.55, 'rgba(12, 10, 9, 0.32)');
  grad.addColorStop(1, 'rgba(12, 10, 9, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, s, s);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/** Bathroom Ceramic Mosaic Tile Texture + Bump */
export function createBathroomTileTexture(maxAniso: number): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const s = 512;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const ctx = c.getContext('2d')!;

  const b = document.createElement('canvas');
  b.width = s;
  b.height = s;
  const bCtx = b.getContext('2d')!;

  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(0, 0, s, s);
  bCtx.fillStyle = '#c8c8c8';
  bCtx.fillRect(0, 0, s, s);

  const tile = 64;
  for (let y = 0; y < s; y += tile) {
    for (let x = 0; x < s; x += tile) {
      const idx = (x / tile + y / tile) % 4;
      const colors = ['#f0f9ff', '#e0f2fe', '#bae6fd', '#f8fafc'];
      ctx.fillStyle = colors[idx];
      ctx.fillRect(x + 3, y + 3, tile - 6, tile - 6);

      // Subtle diamond mosaic accent at corners
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(x + tile - 6, y + tile - 6, 8, 8);

      bCtx.strokeStyle = '#383838';
      bCtx.lineWidth = 4;
      bCtx.strokeRect(x, y, tile, tile);
    }
  }

  return {
    map: finalizeColorTexture(c, maxAniso, 3, 2),
    bump: finalizeDataTexture(b, maxAniso, 3, 2),
  };
}

/** Cozy Embroidered Kurdish Bedroom Quilt Texture */
export function createQuiltTexture(maxAniso: number): THREE.CanvasTexture {
  const s = 512;
  const canvas = document.createElement('canvas');
  canvas.width = s;
  canvas.height = s;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#7f1d1d';
  ctx.fillRect(0, 0, s, s);

  const cell = 64;
  for (let y = 0; y < s; y += cell) {
    for (let x = 0; x < s; x += cell) {
      const even = ((x / cell) + (y / cell)) % 2 === 0;
      ctx.fillStyle = even ? '#991b1b' : '#0f766e';
      ctx.fillRect(x + 4, y + 4, cell - 8, cell - 8);

      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(x + 10, y + 10, cell - 20, cell - 20);

      ctx.fillStyle = '#fef3c7';
      ctx.beginPath();
      ctx.arc(x + cell / 2, y + cell / 2, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  return finalizeColorTexture(canvas, maxAniso, 2, 2);
}

/** Companion Cat Fur Texture with Custom Coat Color */
export function createCustomFurTexture(
  maxAniso: number,
  topHex: string,
  bottomHex: string,
  stripeRgba: string,
): THREE.CanvasTexture {
  const s = 256;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const ctx = c.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, s);
  grad.addColorStop(0, topHex);
  grad.addColorStop(1, bottomHex);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, s, s);

  ctx.fillStyle = stripeRgba;
  for (let y = 20; y < s; y += 44) {
    ctx.beginPath();
    ctx.ellipse(s * 0.28, y, 42, 7, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(s * 0.72, y + 10, 42, 7, -0.15, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let i = 0; i < 4500; i++) {
    const x = Math.random() * s;
    const y = Math.random() * s;
    ctx.strokeStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.12)';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y + 5 + Math.random() * 6);
    ctx.stroke();
  }

  return finalizeColorTexture(c, maxAniso);
}

