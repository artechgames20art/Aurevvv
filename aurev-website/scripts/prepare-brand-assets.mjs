// Splits the supplied AUREV logo sheet (.image-sources/brand-src.jpg, black
// backdrop) into transparent brand assets:
//   public/brand/logo-lockup.webp    monogram + wordmark together
//   public/brand/logo-monogram.webp  gold ribbon "A"
//   public/brand/logo-wordmark.webp  white "AUREV"
//   src/app/icon.png, src/app/apple-icon.png  favicons on the brand dark tile
// Usage: node scripts/prepare-brand-assets.mjs   (requires: npm i -D sharp)
import sharp from "sharp";
import { mkdir } from "node:fs/promises";

await mkdir("public/brand", { recursive: true });
await mkdir("src/app", { recursive: true });

const { data, info } = await sharp(".image-sources/brand-src.jpg").removeAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: w, height: h, channels: c } = info;
const total = w * h;

// 1. Flood the dark backdrop from the edges; the logo strokes stay opaque.
const isBg = (p) => {
  const r = data[p * c], g = data[p * c + 1], b = data[p * c + 2];
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  return max <= 42 && max - min <= 24;
};
const bg = new Uint8Array(total);
const queue = new Int32Array(total);
let head = 0, tail = 0;
const push = (p) => { if (p >= 0 && p < total && !bg[p] && isBg(p)) { bg[p] = 1; queue[tail++] = p; } };
for (let x = 0; x < w; x++) { push(x); push((h - 1) * w + x); }
for (let y = 0; y < h; y++) { push(y * w); push(y * w + w - 1); }
while (head < tail) {
  const p = queue[head++];
  if (p % w) push(p - 1);
  if (p % w < w - 1) push(p + 1);
  push(p - w); push(p + w);
}
const alpha = new Uint8Array(total);
for (let p = 0; p < total; p++) alpha[p] = bg[p] ? 0 : 255;

const bbox = (x0, x1, y0, y1) => {
  let left = w, top = h, right = 0, bottom = 0;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    if (alpha[y * w + x]) {
      if (x < left) left = x; if (x > right) right = x;
      if (y < top) top = y; if (y > bottom) bottom = y;
    }
  }
  return { left, top, right, bottom };
};
const full = bbox(0, w, 0, h);
if (full.right <= full.left) throw new Error("No logo found in brand source.");

// 2. Split monogram / wordmark at the widest empty column gap.
const columnEmpty = [];
for (let x = full.left; x <= full.right; x++) {
  let empty = true;
  for (let y = full.top; y <= full.bottom; y++) if (alpha[y * w + x]) { empty = false; break; }
  columnEmpty.push(empty);
}
let bestStart = -1, bestLen = 0, start = -1;
for (let i = 0; i < columnEmpty.length; i++) {
  if (columnEmpty[i] && start < 0) start = i;
  if ((!columnEmpty[i] || i === columnEmpty.length - 1) && start >= 0) {
    const len = i - start;
    if (len > bestLen && start > columnEmpty.length * 0.2 && start < columnEmpty.length * 0.8) { bestLen = len; bestStart = start; }
    start = -1;
  }
}
const monoEnd = bestStart > 0 ? full.left + bestStart - 1 : full.right;
const wordStart = bestStart > 0 ? full.left + bestStart + bestLen : full.right;

const cutouts = [
  { name: "logo-lockup", box: full },
  { name: "logo-monogram", box: bbox(full.left, monoEnd + 1, full.top, full.bottom + 1) },
  { name: "logo-wordmark", box: bbox(wordStart, full.right + 1, full.top, full.bottom + 1) },
];

const rgbaFor = (box) => {
  const bw = box.right - box.left + 1, bh = box.bottom - box.top + 1;
  const buf = Buffer.alloc(bw * bh * 4);
  for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) {
    const s = (y + box.top) * w + (x + box.left), d = (y * bw + x) * 4;
    buf[d] = data[s * c]; buf[d + 1] = data[s * c + 1]; buf[d + 2] = data[s * c + 2];
    buf[d + 3] = alpha[s];
  }
  return { buf, bw, bh };
};

for (const { name, box } of cutouts) {
  const { buf, bw, bh } = rgbaFor(box);
  await sharp(buf, { raw: { width: bw, height: bh, channels: 4 } })
    .webp({ quality: 92, alphaQuality: 100, effort: 6 })
    .toFile(`public/brand/${name}.webp`);
  console.log(`${name}: ${bw}x${bh}`);
}

// 3. Favicons: gold monogram on the brand dark tile.
const mono = cutouts[1];
const { buf: monoBuf, bw: monoW, bh: monoH } = rgbaFor(mono.box);
const monogramPng = await sharp(monoBuf, { raw: { width: monoW, height: monoH, channels: 4 } }).png().toBuffer();
for (const [file, size, radius] of [["icon.png", 512, 110], ["apple-icon.png", 180, 40]]) {
  const tile = await sharp(Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${radius}" fill="#171710"/></svg>`,
  )).png().toBuffer();
  const mark = await sharp(monogramPng).resize({ width: Math.round(size * 0.56), height: Math.round(size * 0.56), fit: "inside" }).toBuffer();
  await sharp(tile).composite([{ input: mark, gravity: "center" }]).png().toFile(`src/app/${file}`);
  console.log(`${file}: ${size}x${size}`);
}