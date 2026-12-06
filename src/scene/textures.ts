import * as THREE from 'three';

function makeCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('2D canvas context unavailable');
  }
  return [canvas, ctx];
}

function finalizeColorTexture(
  canvas: HTMLCanvasElement,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

function finalizeDataTexture(
  canvas: HTMLCanvasElement,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = anisotropy;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

export interface FloorTileTextures {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
}

export function createFloorTileTextures(
  anisotropy: number,
  repeatX: number,
  repeatY: number
): FloorTileTextures {
  const size = 512;
  const [cColor, ctx] = makeCanvas(size, size);
  const [cRough, ctxR] = makeCanvas(size, size);
  const [cBump, ctxB] = makeCanvas(size, size);

  // Warm cream porcelain tile base (calibrated to prevent blow-out under bright overhead light)
  ctx.fillStyle = '#e5dfd3';
  ctx.fillRect(0, 0, size, size);

  // Subtle tile micro-marble variation
  for (let i = 0; i < 1600; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 1 + Math.random() * 5;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(205, 198, 185, 0.28)' : 'rgba(255, 255, 255, 0.28)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Soft sheen roughness base (glossy ceramic = low roughness, grout = high roughness)
  ctxR.fillStyle = '#484848';
  ctxR.fillRect(0, 0, size, size);

  ctxB.fillStyle = '#e8e8e8';
  ctxB.fillRect(0, 0, size, size);

  // Draw 2x2 tiles per repeat unit
  const half = size / 2;
  const groutW = 7;
  const drawGrout = (c: CanvasRenderingContext2D, color: string) => {
    c.fillStyle = color;
    c.fillRect(0, 0, size, groutW);
    c.fillRect(0, half - groutW / 2, size, groutW);
    c.fillRect(0, 0, groutW, size);
    c.fillRect(half - groutW / 2, 0, groutW, size);
  };

  drawGrout(ctx, '#9f988c');
  drawGrout(ctxR, '#dcdcdc'); // matte grout
  drawGrout(ctxB, '#505050'); // recessed grout

  return {
    map: finalizeColorTexture(cColor, anisotropy, repeatX, repeatY),
    roughnessMap: finalizeDataTexture(cRough, anisotropy, repeatX, repeatY),
    bumpMap: finalizeDataTexture(cBump, anisotropy, repeatX, repeatY),
  };
}

export function createCeilingTileTexture(
  anisotropy: number,
  repeatX: number,
  repeatY: number
): THREE.CanvasTexture {
  const size = 256;
  const [canvas, ctx] = makeCanvas(size, size);

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, size, size);

  // Fine acoustic pinholes
  ctx.fillStyle = '#cbd5e1';
  for (let y = 10; y < size; y += 14) {
    for (let x = 10; x < size; x += 14) {
      if ((x + y) % 28 === 0) {
        ctx.fillRect(x, y, 2, 2);
      }
    }
  }

  // White T-bar grid shadow lines
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 5;
  ctx.strokeRect(2, 2, size - 4, size - 4);
  ctx.beginPath();
  ctx.moveTo(size / 2, 0);
  ctx.lineTo(size / 2, size);
  ctx.moveTo(0, size / 2);
  ctx.lineTo(size, size / 2);
  ctx.stroke();

  return finalizeColorTexture(canvas, anisotropy, repeatX, repeatY);
}

export function createPavingTexture(
  anisotropy: number,
  repeatX: number,
  repeatY: number
): THREE.CanvasTexture {
  const size = 256;
  const [canvas, ctx] = makeCanvas(size, size);
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(0, 0, size, size);

  const cols = 4;
  const rows = 4;
  const w = size / cols;
  const h = size / rows;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const shade = 135 + ((r * 7 + c * 13) % 25);
      ctx.fillStyle = `rgb(${shade}, ${shade + 4}, ${shade + 10})`;
      const offset = r % 2 === 0 ? 0 : w / 2;
      ctx.fillRect((c * w + offset) % size + 2, r * h + 2, w - 4, h - 4);
    }
  }
  return finalizeColorTexture(canvas, anisotropy, repeatX, repeatY);
}

export function createRubberMatTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 128);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 0, 256, 128);
  ctx.fillStyle = '#0f172a';
  for (let y = 6; y < 128; y += 10) {
    ctx.fillRect(6, y, 244, 4);
  }
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, 250, 122);
  return finalizeColorTexture(canvas, anisotropy);
}

export function createWallFriezeTexture(
  title: string,
  subtitle: string,
  anisotropy: number
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(1024, 192);

  // Clean Indomaret-inspired tri-color wall band
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 1024, 192);

  // Top Royal Blue field
  ctx.fillStyle = '#005baa';
  ctx.fillRect(0, 0, 1024, 122);

  // Middle Yellow accent band
  ctx.fillStyle = '#facc15';
  ctx.fillRect(0, 122, 1024, 24);

  // Bottom Crimson Red band
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(0, 146, 1024, 46);

  // Crisp Category Typography
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 48px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 44, 52);

  ctx.fillStyle = '#dbeafe';
  ctx.font = '600 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(subtitle, 46, 96);

  return finalizeColorTexture(canvas, anisotropy);
}

export function createSignTexture(
  title: string,
  bgHex: string,
  fgHex: string,
  subtitle = '',
  anisotropy = 4,
  width = 512,
  height = 160
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(width, height);
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, width, height);

  // Subtle top/bottom trim stripe
  ctx.fillStyle = '#facc15';
  ctx.fillRect(0, height - 10, width, 10);

  ctx.fillStyle = fgHex;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (subtitle) {
    ctx.font = `700 ${Math.floor(height * 0.28)}px "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.fillText(title, width / 2, height * 0.38);
    ctx.font = `600 ${Math.floor(height * 0.17)}px "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.fillStyle = '#e2e8f0';
    ctx.fillText(subtitle, width / 2, height * 0.72);
  } else {
    ctx.font = `700 ${Math.floor(height * 0.34)}px "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.fillText(title, width / 2, height * 0.46);
  }
  return finalizeColorTexture(canvas, anisotropy);
}

export function createPriceRailTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 48);
  ctx.fillStyle = '#005baa';
  ctx.fillRect(0, 0, 512, 48);

  const labels = [
    { price: 'Rp 3.500', promo: false },
    { price: 'Rp 8.900', promo: true },
    { price: 'Rp 12.500', promo: false },
    { price: 'Rp 6.400', promo: false },
    { price: 'Rp 19.900', promo: true },
    { price: 'Rp 5.200', promo: false },
  ];

  const slotW = 512 / labels.length;
  labels.forEach((item, idx) => {
    const x = idx * slotW + 4;
    ctx.fillStyle = item.promo ? '#facc15' : '#ffffff';
    ctx.fillRect(x, 6, slotW - 8, 36);
    if (item.promo) {
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(x, 6, slotW - 8, 12);
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 9px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('HEMAT', x + 5, 15);
    }
    ctx.fillStyle = '#0f172a';
    ctx.font = '700 13px "JetBrains Mono", monospace';
    ctx.fillText(item.price, x + 5, item.promo ? 34 : 28);
  });

  return finalizeColorTexture(canvas, anisotropy, 2, 1);
}

export function createPosScreenTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 320);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 512, 320);

  // Top POS bar
  ctx.fillStyle = '#005baa';
  ctx.fillRect(0, 0, 512, 44);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('KASIR 01 · POINT OF SALE', 16, 28);

  // Receipt panel
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(14, 56, 300, 250);
  ctx.fillStyle = '#0f172a';
  ctx.font = '600 14px "JetBrains Mono", monospace';
  const rows = [
    ['INDOMIE GORENG x3', '9.600'],
    ['TEH BOTOL 350ML x2', '8.400'],
    ['ROTI TAWAR SPESIAL', '16.500'],
    ['AIR MINERAL 600ML', '4.000'],
  ];
  rows.forEach(([name, price], i) => {
    const y = 84 + i * 32;
    ctx.fillText(name, 24, y);
    ctx.fillText(price, 240, y);
  });

  // Total box
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(22, 232, 284, 62);
  ctx.fillStyle = '#005baa';
  ctx.font = '700 22px "JetBrains Mono", monospace';
  ctx.fillText('TOTAL  Rp 38.500', 32, 270);

  // Right quick buttons
  const btns = ['#16a34a', '#dc2626', '#0284c7', '#f59e0b'];
  btns.forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.fillRect(328, 56 + i * 62, 170, 52);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 16px "Plus Jakarta Sans", sans-serif';
    const labels = ['BAYAR TUNAI', 'QRIS', 'DEBIT / EDC', 'MEMBER'];
    ctx.fillText(labels[i], 346, 88 + i * 62);
  });

  return finalizeColorTexture(canvas, anisotropy);
}

export function createQrisStandTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 360);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 256, 360);

  ctx.fillStyle = '#dc2626';
  ctx.fillRect(0, 0, 256, 56);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 28px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('QRIS', 128, 38);

  // Deterministic QR grid
  ctx.fillStyle = '#0f172a';
  const startX = 48;
  const startY = 88;
  const cell = 10;
  for (let r = 0; r < 16; r++) {
    for (let c = 0; c < 16; c++) {
      const corner =
        (r < 4 && c < 4) ||
        (r < 4 && c > 11) ||
        (r > 11 && c < 4);
      const fill = corner || ((r * 7 + c * 11 + r * c) % 3 === 0);
      if (fill) {
        ctx.fillRect(startX + c * cell, startY + r * cell, cell - 1, cell - 1);
      }
    }
  }

  ctx.fillStyle = '#005baa';
  ctx.font = '700 16px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('SCAN BAYAR DI SINI', 128, 295);
  ctx.fillStyle = '#64748b';
  ctx.font = '500 12px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('GPN · DOMPET DIGITAL', 128, 322);

  return finalizeColorTexture(canvas, anisotropy);
}

export function createAtmScreenTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 192);
  ctx.fillStyle = '#004182';
  ctx.fillRect(0, 0, 256, 192);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(0, 0, 256, 32);
  ctx.fillStyle = '#0f172a';
  ctx.font = '700 14px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('ATM LINK · TUNAI 24 JAM', 18, 21);

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 16px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('SILAKAN MASUKKAN', 34, 88);
  ctx.fillText('KARTU ATM ANDA', 46, 114);
  ctx.fillStyle = '#93c5fd';
  ctx.font = '500 12px "JetBrains Mono", monospace';
  ctx.fillText('TARIK TUNAI · TRANSFER · QR', 26, 156);
  return finalizeColorTexture(canvas, anisotropy);
}

export function createDoorDecalTexture(
  title: string,
  sub: string,
  anisotropy: number
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 128);
  ctx.fillStyle = '#005baa';
  ctx.fillRect(0, 0, 256, 128);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(0, 0, 256, 18);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(0, 110, 256, 18);

  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.font = '700 26px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(title, 128, 60);
  ctx.font = '600 15px "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = '#dbeafe';
  ctx.fillText(sub, 128, 88);
  return finalizeColorTexture(canvas, anisotropy);
}

export function createStoreBoardTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 320);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 512, 320);
  ctx.strokeStyle = '#005baa';
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, 502, 310);

  ctx.fillStyle = '#005baa';
  ctx.fillRect(10, 10, 492, 52);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('PAPAN OPERASIONAL TOKO', 28, 43);

  ctx.fillStyle = '#334155';
  ctx.font = '600 16px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('• Kebersihan Lantai & Rak: Terjaga', 30, 104);
  ctx.fillText('• Suhu Chiller Minuman: 2°C – 4°C', 30, 140);
  ctx.fillText('• Pengecekan Expired Produk: Harian', 30, 176);
  ctx.fillText('• Pelayanan Kasir: Senyum, Salam, Sapa', 30, 212);

  ctx.fillStyle = '#dc2626';
  ctx.fillRect(30, 244, 452, 44);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('UTAMAKAN KEPUASAN PELANGGAN', 86, 272);

  return finalizeColorTexture(canvas, anisotropy);
}

export function createProductAtlasTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  const palettes = [
    { bg: '#dc2626', band: '#facc15', text: '#ffffff', label: 'MIE GORENG' },
    { bg: '#f97316', band: '#1e293b', text: '#ffffff', label: 'SNACK' },
    { bg: '#005baa', band: '#38bdf8', text: '#ffffff', label: 'MINERAL' },
    { bg: '#16a34a', band: '#fef08a', text: '#ffffff', label: 'TEH SEGAR' },
    { bg: '#7c2d12', band: '#fde68a', text: '#ffffff', label: 'KOPI SUSU' },
    { bg: '#9333ea', band: '#f472b6', text: '#ffffff', label: 'DETERJEN' },
    { bg: '#eab308', band: '#b91c1c', text: '#1e293b', label: 'BISKUIT' },
    { bg: '#0284c7', band: '#ffffff', text: '#ffffff', label: 'SUSU UHT' },
  ];

  const cols = 4;
  const rows = 2;
  const cellW = 512 / cols;
  const cellH = 512 / rows;

  palettes.forEach((p, idx) => {
    const c = idx % cols;
    const r = Math.floor(idx / cols);
    const x = c * cellW;
    const y = r * cellH;

    ctx.fillStyle = p.bg;
    ctx.fillRect(x, y, cellW, cellH);

    ctx.fillStyle = p.band;
    ctx.fillRect(x, y + cellH * 0.25, cellW, cellH * 0.22);

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x + 12, y + cellH * 0.65, cellW - 24, 18);

    ctx.fillStyle = p.text;
    ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(p.label, x + cellW / 2, y + cellH * 0.39);
  });

  return finalizeColorTexture(canvas, anisotropy);
}

export function createGrassTexture(
  anisotropy: number,
  repeatX: number,
  repeatY: number
): THREE.CanvasTexture {
  const size = 256;
  const [canvas, ctx] = makeCanvas(size, size);

  ctx.fillStyle = '#3f7d32';
  ctx.fillRect(0, 0, size, size);

  // Subtle natural turf stripes
  ctx.fillStyle = 'rgba(74, 138, 56, 0.32)';
  ctx.fillRect(0, 0, size / 2, size);

  // Deterministic grass blade speckles
  for (let i = 0; i < 2400; i++) {
    const x = ((i * 73) % 251) + ((i * 17) % 5);
    const y = ((i * 137) % 251) + ((i * 29) % 5);
    const shade = i % 3 === 0 ? '#2f6524' : i % 3 === 1 ? '#579a41' : '#65a84e';
    ctx.fillStyle = shade;
    ctx.fillRect(x % size, y % size, 2, 3);
  }

  return finalizeColorTexture(canvas, anisotropy, repeatX, repeatY);
}

export function createAsphaltRoadTexture(
  anisotropy: number,
  repeatX: number,
  repeatY: number
): THREE.CanvasTexture {
  const size = 512;
  const [canvas, ctx] = makeCanvas(size, size);

  ctx.fillStyle = '#2b3441';
  ctx.fillRect(0, 0, size, size);

  // Asphalt mineral aggregate grain
  for (let i = 0; i < 4500; i++) {
    const x = (i * 97) % size;
    const y = (i * 193) % size;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(148, 163, 184, 0.14)' : 'rgba(15, 23, 42, 0.25)';
    ctx.fillRect(x, y, 2, 2);
  }

  // Solid edge shoulder lines
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(0, 16, size, 8);
  ctx.fillRect(0, size - 24, size, 8);

  // Dashed center lane divider
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(32, size / 2 - 5, 160, 10);
  ctx.fillRect(288, size / 2 - 5, 160, 10);

  return finalizeColorTexture(canvas, anisotropy, repeatX, repeatY);
}

export function createBarkTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(128, 256);
  ctx.fillStyle = '#5c4033';
  ctx.fillRect(0, 0, 128, 256);
  for (let i = 0; i < 90; i++) {
    const x = (i * 19) % 128;
    ctx.fillStyle = i % 2 === 0 ? '#432d23' : '#735343';
    ctx.fillRect(x, 0, 3, 256);
  }
  return finalizeColorTexture(canvas, anisotropy);
}

