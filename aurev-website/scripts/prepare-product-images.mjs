// Builds transparent WebP product cutouts from the chroma-keyed studio shots
// in .image-sources/key/*.png (flat magenta backdrop).
//
// Pipeline per image:
//   1. hard magenta mask (saturated pink pixels only — no garment color matches)
//   2. flood-fill the mask from the image edges so interior garment details can
//      never be removed (the old black-on-black flood-fill leaked into dark fabric)
//   3. anti-alias the alpha edge and despill magenta fringe
//   4. crop to the garment, resize, export optimized WebP
//
// Usage: node scripts/prepare-product-images.mjs   (requires: npm i -D sharp)
import sharp from "sharp";
import { mkdir } from "node:fs/promises";

await mkdir("public/images", { recursive: true });

const targets = [
  { name: "varsity", width: 1000, height: 1200 },
  { name: "hoodie", width: 1000, height: 1200 },
  { name: "hoodie-black", width: 900, height: 1100 },
  { name: "tee", width: 1000, height: 1200 },
  { name: "tee-black", width: 900, height: 1100 },
  { name: "bomber", width: 1000, height: 1200 },
  { name: "bomber-black", width: 900, height: 1100 },
];

const isMagenta = (r, g, b) => {
  const minRB = Math.min(r, b);
  return minRB > 110 && g < 90 && minRB - g > 60;
};

for (const { name, width, height } of targets) {
  const { data, info } = await sharp(`.image-sources/key/${name}.png`).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h, channels: c } = info;
  const total = w * h;

  // 1+2. hard mask, flood-filled from the borders only.
  const background = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0, tail = 0;
  const push = (p) => {
    if (p < 0 || p >= total || background[p]) return;
    if (!isMagenta(data[p * c], data[p * c + 1], data[p * c + 2])) return;
    background[p] = 1; queue[tail++] = p;
  };
  for (let x = 0; x < w; x++) { push(x); push((h - 1) * w + x); }
  for (let y = 0; y < h; y++) { push(y * w); push(y * w + w - 1); }
  while (head < tail) {
    const p = queue[head++];
    if (p % w) push(p - 1);
    if (p % w < w - 1) push(p + 1);
    push(p - w); push(p + w);
  }
  let kept = 0;
  for (let p = 0; p < total; p++) if (!background[p]) kept++;
  if (kept < total * 0.03) throw new Error(`Chroma key removed too much of ${name} — check the backdrop.`);

  // 3. alpha with despill for fringe pixels.
  const rgba = Buffer.alloc(total * 4);
  let left = w, top = h, right = 0, bottom = 0;
  for (let p = 0; p < total; p++) {
    const r = data[p * c], g = data[p * c + 1], b = data[p * c + 2];
    let outR = r, outG = g, outB = b;
    if (background[p]) {
      rgba[p * 4 + 3] = 0;
      continue;
    }
    // Magenta spill sits on edge pixels: pinkish cast where red+blue exceed green.
    if (r > g + 36 && b > g + 36) { outG = Math.min(255, Math.round((r + b) / 2)); outR = Math.min(255, outR + 12); outB = Math.min(255, outB + 12); }
    rgba[p * 4] = outR; rgba[p * 4 + 1] = outG; rgba[p * 4 + 2] = outB; rgba[p * 4 + 3] = 255;
    const x = p % w, y = Math.floor(p / w);
    if (x < left) left = x;
    if (x > right) right = x;
    if (y < top) top = y;
    if (y > bottom) bottom = y;
  }
  if (right <= left || bottom <= top) throw new Error(`Cutout for ${name} is empty.`);

  // Single pipeline (raw -> extract -> resize -> webp). Intermediate raw
  // round-trips after extract() corrupt pixels with this sharp build, so the
  // alpha stays binary here — the same approach the original cutouts used.
  await sharp(rgba, { raw: { width: w, height: h, channels: 4 } })
    .extract({ left, top, width: right - left + 1, height: bottom - top + 1 })
    .resize({ width, height, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 90, alphaQuality: 100, effort: 6 })
    .toFile(`public/images/${name}.webp`);
  console.log(`${name}: garment ${right - left + 1}x${bottom - top + 1}, kept ${(100 * kept / total).toFixed(1)}%`);
}