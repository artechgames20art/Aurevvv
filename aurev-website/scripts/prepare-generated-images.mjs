// Converts the generated product shots in .image-sources/ into transparent
// WebP cutouts for the storefront: flood-fills the black studio background
// from the image edges, crops to the garment, and exports optimized WebP.
// Usage: node scripts/prepare-generated-images.mjs   (requires: npm i -D sharp)
import sharp from "sharp";
import { mkdir } from "node:fs/promises";

await mkdir("public/images", { recursive: true });

const sources = ".image-sources";
const targets = [
  { name: "varsity", width: 1000, height: 1200 },
  { name: "hoodie", width: 1000, height: 1200 },
  { name: "hoodie-black", width: 900, height: 1100 },
  { name: "tee", width: 1000, height: 1200 },
  { name: "tee-black", width: 900, height: 1100 },
  { name: "bomber", width: 1000, height: 1200 },
  { name: "bomber-black", width: 900, height: 1100 },
];

for (const { name, width, height } of targets) {
  const { data, info } = await sharp(`${sources}/${name}.png`).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h, channels: c } = info;
  // Background candidate: very dark, near-neutral pixel (the black studio backdrop).
  const isBackground = (p) => {
    const r = data[p * c], g = data[p * c + 1], b = data[p * c + 2];
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    return max <= 30 && max - min <= 16;
  };
  const seen = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let head = 0, tail = 0;
  const push = (p) => { if (p >= 0 && p < w * h && !seen[p] && isBackground(p)) { seen[p] = 1; queue[tail++] = p; } };
  for (let x = 0; x < w; x++) { push(x); push((h - 1) * w + x); }
  for (let y = 0; y < h; y++) { push(y * w); push(y * w + w - 1); }
  while (head < tail) {
    const p = queue[head++];
    if (p % w) push(p - 1);
    if (p % w < w - 1) push(p + 1);
    push(p - w); push(p + w);
  }
  const rgba = Buffer.alloc(w * h * 4);
  let left = w, top = h, right = 0, bottom = 0;
  for (let p = 0; p < w * h; p++) {
    for (let k = 0; k < 3; k++) rgba[p * 4 + k] = data[p * c + k];
    rgba[p * 4 + 3] = seen[p] ? 0 : 255;
    if (!seen[p]) {
      left = Math.min(left, p % w); top = Math.min(top, Math.floor(p / w));
      right = Math.max(right, p % w); bottom = Math.max(bottom, Math.floor(p / w));
    }
  }
  if (right <= left || bottom <= top) throw new Error(`Background removal found no garment for ${name}.`);
  await sharp(rgba, { raw: { width: w, height: h, channels: 4 } })
    .extract({ left, top, width: right - left + 1, height: bottom - top + 1 })
    .resize({ width, height, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 90, alphaQuality: 100, effort: 6 })
    .toFile(`public/images/${name}.webp`);
  console.log(`${name}: ${(100 - (tail / (w * h)) * 100).toFixed(1)}% of pixels kept, cutout ${right - left + 1}x${bottom - top + 1}.`);
}