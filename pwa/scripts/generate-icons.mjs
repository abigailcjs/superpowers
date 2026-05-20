// Minimal dependency-free PNG generator for app icons.
// Produces solid-gradient square icons with a centered "B" glyph approximated
// by hand-rasterizing strokes — good enough for an installable PWA icon.

import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import zlib from 'node:zlib';

function crc32(buf) {
  let c;
  const table = [];
  for (let n = 0; n < 256; n++) {
    c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) crc = (crc >>> 8) ^ table[(crc ^ buf[i]) & 0xff];
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcInput = Buffer.concat([typeBuf, data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(crcInput), 0);
  return Buffer.concat([len, typeBuf, data, crc]);
}

function encodePng(width, height, pixels /* Uint8Array RGBA */) {
  // PNG signature
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // color type RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  // Raw scanlines with filter byte
  const raw = Buffer.alloc((width * 4 + 1) * height);
  let p = 0;
  for (let y = 0; y < height; y++) {
    raw[p++] = 0; // filter: none
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      raw[p++] = pixels[i];
      raw[p++] = pixels[i + 1];
      raw[p++] = pixels[i + 2];
      raw[p++] = pixels[i + 3];
    }
  }
  const idatData = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    sig,
    chunk('IHDR', ihdr),
    chunk('IDAT', idatData),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

// Color helpers
const hex = (s) => {
  const v = s.replace('#', '');
  return [parseInt(v.slice(0, 2), 16), parseInt(v.slice(2, 4), 16), parseInt(v.slice(4, 6), 16)];
};
const lerp = (a, b, t) => a + (b - a) * t;
const lerpColor = (c1, c2, t) => [Math.round(lerp(c1[0], c2[0], t)), Math.round(lerp(c1[1], c2[1], t)), Math.round(lerp(c1[2], c2[2], t))];

function buildIcon({ size, maskable = false }) {
  const px = new Uint8Array(size * size * 4);
  const c1 = hex('#6366f1'); // accent
  const c2 = hex('#f97316'); // warm
  const bg = hex('#0f172a');

  const cornerRadius = maskable ? 0 : Math.round(size * 0.22);
  const safeInset = maskable ? Math.round(size * 0.1) : 0;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;

      // Outside the rounded square: transparent (or bg if maskable)
      let inside = true;
      if (!maskable) {
        const r = cornerRadius;
        const minD = Math.min(x, y, size - 1 - x, size - 1 - y);
        if (minD < r) {
          const cx = x < r ? r : x > size - 1 - r ? size - 1 - r : x;
          const cy = y < r ? r : y > size - 1 - r ? size - 1 - r : y;
          const dx = x - cx;
          const dy = y - cy;
          if (dx * dx + dy * dy > r * r) inside = false;
        }
      }
      if (!inside) {
        px[i] = 0; px[i + 1] = 0; px[i + 2] = 0; px[i + 3] = 0;
        continue;
      }

      // Diagonal gradient
      const t = (x + y) / (2 * size);
      const col = lerpColor(c1, c2, t);
      px[i] = col[0]; px[i + 1] = col[1]; px[i + 2] = col[2]; px[i + 3] = 255;
    }
  }

  // Draw a stylized "B" glyph in white
  drawB(px, size, safeInset);
  return encodePng(size, size, px);
}

// Signed-distance-field "B": for every pixel, compute coverage and composite
// white over the gradient background with anti-aliasing.
function drawB(px, size, inset = 0) {
  const white = [255, 255, 255];
  // Letter bounding box, centered
  const boxW = size * 0.42;
  const boxH = size * 0.56;
  const left = (size - boxW) / 2;
  const top = (size - boxH) / 2;
  const right = left + boxW;
  const bottom = top + boxH;
  const mid = top + boxH * 0.5;
  const stroke = size * 0.085;

  // Stem rectangle
  const stem = { x0: left, y0: top, x1: left + stroke, y1: bottom };

  // Top bowl: half-ring on the right side of the stem
  const topBowl = {
    cx: left + stroke * 0.5,
    cy: (top + mid) / 2,
    rOuter: (mid - top) / 2 + stroke * 0.05,
    rInner: (mid - top) / 2 - stroke,
  };
  // Bottom bowl
  const botBowl = {
    cx: left + stroke * 0.5,
    cy: (mid + bottom) / 2,
    rOuter: (bottom - mid) / 2 + stroke * 0.05,
    rInner: (bottom - mid) / 2 - stroke,
  };

  // Top horizontal cap (connects stem to top bowl outer top)
  const topBar = {
    x0: left,
    y0: top,
    x1: topBowl.cx + topBowl.rOuter * 0.2,
    y1: top + stroke,
  };
  // Middle horizontal cap
  const midBar = {
    x0: left,
    y0: mid - stroke * 0.5,
    x1: botBowl.cx + botBowl.rOuter * 0.2,
    y1: mid + stroke * 0.5,
  };
  // Bottom horizontal cap
  const botBar = {
    x0: left,
    y0: bottom - stroke,
    x1: botBowl.cx + botBowl.rOuter * 0.2,
    y1: bottom,
  };

  // Compute coverage per pixel (1px AA window)
  const coverage = (x, y) => {
    // Distance helpers
    let inside = 0;

    // Rect tests
    const inRect = (r) => x >= r.x0 - 0.5 && x <= r.x1 - 0.5 && y >= r.y0 - 0.5 && y <= r.y1 - 0.5;
    if (inRect(stem) || inRect(topBar) || inRect(midBar) || inRect(botBar)) inside = 1;

    // Bowl tests: in half-ring if dx >= 0 and rInner^2 <= d2 <= rOuter^2
    const checkBowl = (b) => {
      const dx = x - b.cx;
      const dy = y - b.cy;
      if (dx < 0) return 0;
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d > b.rOuter + 0.5 || d < b.rInner - 0.5) return 0;
      // Anti-alias both edges
      const outerCov = Math.min(1, Math.max(0, b.rOuter - d + 0.5));
      const innerCov = Math.min(1, Math.max(0, d - b.rInner + 0.5));
      return Math.min(outerCov, innerCov);
    };

    const bowlCov = Math.max(checkBowl(topBowl), checkBowl(botBowl));
    return Math.max(inside, bowlCov);
  };

  for (let y = Math.floor(top - 2); y <= Math.ceil(bottom + 2); y++) {
    for (let x = Math.floor(left - 2); x <= Math.ceil(right + boxW); x++) {
      if (x < 0 || y < 0 || x >= size || y >= size) continue;
      const c = coverage(x + 0.5, y + 0.5);
      if (c <= 0) continue;
      const i = (y * size + x) * 4;
      const a = c;
      px[i] = Math.round(white[0] * a + px[i] * (1 - a));
      px[i + 1] = Math.round(white[1] * a + px[i + 1] * (1 - a));
      px[i + 2] = Math.round(white[2] * a + px[i + 2] * (1 - a));
      px[i + 3] = 255;
    }
  }
}

const outDir = resolve(process.argv[2] || './public/icons');
mkdirSync(outDir, { recursive: true });

const targets = [
  { name: 'icon-192.png', size: 192, maskable: false },
  { name: 'icon-512.png', size: 512, maskable: false },
  { name: 'icon-maskable-512.png', size: 512, maskable: true },
  { name: 'apple-touch-icon.png', size: 180, maskable: false },
];

for (const t of targets) {
  const buf = buildIcon({ size: t.size, maskable: t.maskable });
  const dest = resolve(outDir, t.name);
  mkdirSync(dirname(dest), { recursive: true });
  writeFileSync(dest, buf);
  console.log(`wrote ${dest} (${buf.length} bytes)`);
}
