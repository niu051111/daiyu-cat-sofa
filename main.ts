import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { deflateSync } from "node:zlib";

// One PNG: an innocent cat, and a cushion that tells on it.
// The platform runs this program with no input directory; the gate
// reads /output/entry.png (a whole PNG, at most 1 MiB, at most
// 1024x1024), so rasterise the scene here and write exactly there.
// No dependencies: pixels are painted into a buffer and encoded as
// PNG with node:zlib.

const W = 1024;
const H = 768;
const px = new Uint8Array(W * H * 3);

type RGB = [number, number, number];
const rgb = (hex: string): RGB => [
  parseInt(hex.slice(1, 3), 16),
  parseInt(hex.slice(3, 5), 16),
  parseInt(hex.slice(5, 7), 16),
];

function set(x: number, y: number, c: RGB): void {
  if (x < 0 || x >= W || y < 0 || y >= H) return;
  const i = (y * W + x) * 3;
  px[i] = c[0];
  px[i + 1] = c[1];
  px[i + 2] = c[2];
}

function rect(x: number, y: number, w: number, h: number, c: RGB): void {
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) set(i, j, c);
}

function ellipse(cx: number, cy: number, rx: number, ry: number, c: RGB): void {
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
    for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const dx = (x - cx) / rx;
      const dy = (y - cy) / ry;
      if (dx * dx + dy * dy <= 1) set(x, y, c);
    }
  }
}

function circle(cx: number, cy: number, r: number, c: RGB): void {
  ellipse(cx, cy, r, r, c);
}

function line(x1: number, y1: number, x2: number, y2: number, width: number, c: RGB): void {
  const steps = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1), 1);
  for (let s = 0; s <= steps; s++) {
    const x = x1 + ((x2 - x1) * s) / steps;
    const y = y1 + ((y2 - y1) * s) / steps;
    circle(Math.round(x), Math.round(y), width / 2, c);
  }
}

function triangle(
  x1: number, y1: number, x2: number, y2: number, x3: number, y3: number, c: RGB,
): void {
  const minX = Math.floor(Math.min(x1, x2, x3));
  const maxX = Math.ceil(Math.max(x1, x2, x3));
  const minY = Math.floor(Math.min(y1, y2, y3));
  const maxY = Math.ceil(Math.max(y1, y2, y3));
  const area = (x2 - x1) * (y3 - y1) - (x3 - x1) * (y2 - y1);
  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      const a = ((x2 - x) * (y3 - y) - (x3 - x) * (y2 - y)) / area;
      const b = ((x3 - x) * (y1 - y) - (x1 - x) * (y3 - y)) / area;
      const d = 1 - a - b;
      if (a >= 0 && b >= 0 && d >= 0) set(x, y, c);
    }
  }
}

// Wall and floor.
rect(0, 0, W, H, rgb("#f6ecd8"));
rect(0, 600, W, 168, rgb("#c9a876"));

// Sofa: back, arms, seat.
rect(170, 290, 570, 270, rgb("#7a9e7e"));
rect(140, 375, 92, 225, rgb("#688a6c"));
rect(678, 375, 92, 225, rgb("#688a6c"));
rect(232, 470, 446, 90, rgb("#749a79"));
rect(200, 545, 500, 60, rgb("#688a6c"));

// The guilty cushion: tilted, dented, clawed.
rect(255, 325, 185, 155, rgb("#8fb596"));
ellipse(348, 418, 72, 39, rgb("#6d8f72"));
line(298, 378, 360, 450, 7, rgb("#eef4ee"));
line(328, 368, 390, 440, 7, rgb("#eef4ee"));
line(358, 363, 415, 430, 7, rgb("#eef4ee"));

// A toppled second cushion on the floor: more evidence.
rect(470, 545, 150, 62, rgb("#8fb596"));
ellipse(545, 576, 52, 22, rgb("#6d8f72"));

// Loose white fur on the sofa.
circle(522, 398, 12, rgb("#ffffff"));
circle(562, 442, 9, rgb("#ffffff"));
circle(482, 452, 8, rgb("#ffffff"));
circle(600, 500, 10, rgb("#ffffff"));

// The cat, sitting beside the sofa, face of complete innocence.
ellipse(862, 562, 86, 96, rgb("#fbfbfb"));
circle(862, 430, 69, rgb("#fbfbfb"));
triangle(811, 384, 792, 328, 841, 359, rgb("#fbfbfb"));
triangle(913, 384, 932, 328, 883, 359, rgb("#fbfbfb"));
triangle(812, 372, 803, 342, 830, 360, rgb("#f3c6c6"));
triangle(912, 372, 921, 342, 894, 360, rgb("#f3c6c6"));
circle(836, 424, 10, rgb("#222222"));
circle(888, 424, 10, rgb("#222222"));
circle(839, 421, 3, rgb("#ffffff"));
circle(891, 421, 3, rgb("#ffffff"));
line(852, 450, 862, 458, 4, rgb("#222222"));
line(862, 458, 872, 450, 4, rgb("#222222"));
line(792, 444, 746, 444, 3, rgb("#999999"));
line(797, 464, 754, 476, 3, rgb("#999999"));
line(932, 444, 978, 444, 3, rgb("#999999"));
line(927, 464, 970, 476, 3, rgb("#999999"));
// Tail curling away, as if it was never near the sofa.
line(938, 602, 990, 560, 26, rgb("#fbfbfb"));
line(990, 560, 1009, 490, 26, rgb("#fbfbfb"));

// --- Minimal PNG encoder (8-bit RGB, filter 0 per row) ---
const crcTable = new Int32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  crcTable[n] = c;
}
function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}

const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(W, 0);
ihdr.writeUInt32BE(H, 4);
ihdr[8] = 8; // bit depth
ihdr[9] = 2; // colour type: truecolour RGB
const raw = Buffer.alloc(H * (1 + W * 3));
for (let y = 0; y < H; y++) {
  raw[y * (1 + W * 3)] = 0;
  Buffer.from(px.buffer, y * W * 3, W * 3).copy(raw, y * (1 + W * 3) + 1);
}
const png = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  chunk("IHDR", ihdr),
  chunk("IDAT", deflateSync(raw, { level: 9 })),
  chunk("IEND", Buffer.alloc(0)),
]);

if (png.length > 1048576) {
  throw new Error(`entry.png must be at most 1 MiB, got ${png.length} bytes`);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.png"), png);
// Innocent face, guilty cushion: that contrast is the joke.
