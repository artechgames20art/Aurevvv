import sharp from 'sharp';

for (const name of ['varsity', 'hoodie', 'tee', 'bomber']) {
  const { data, info } = await sharp(`public/images/${name}-original.png`).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h, channels: c } = info;
  const seen = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let head = 0, tail = 0;
  const push = (p) => {
    if (p < 0 || p >= w * h || seen[p]) return;
    const i = p * c;
    const min = Math.min(data[i], data[i + 1], data[i + 2]);
    const max = Math.max(data[i], data[i + 1], data[i + 2]);
    if (min >= 241 && max - min < 15) { seen[p] = 1; queue[tail++] = p; }
  };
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
    if (!seen[p]) { left = Math.min(left, p % w); top = Math.min(top, Math.floor(p / w)); right = Math.max(right, p % w); bottom = Math.max(bottom, Math.floor(p / w)); }
  }
  await sharp(rgba, { raw: { width: w, height: h, channels: 4 } }).extract({ left, top, width: right - left + 1, height: bottom - top + 1 }).resize({ width: 1000, height: 1200, fit: 'inside', withoutEnlargement: true }).png().toFile(`public/images/${name}.png`);
  if (name !== 'varsity') {
    for (let p = 0; p < w * h; p++) {
      const l = data[p * c] * .299 + data[p * c + 1] * .587 + data[p * c + 2] * .114;
      const value = Math.round(l * .27);
      rgba[p * 4] = value; rgba[p * 4 + 1] = value; rgba[p * 4 + 2] = value + 2;
    }
    await sharp(rgba, { raw: { width: w, height: h, channels: 4 } }).extract({ left, top, width: right - left + 1, height: bottom - top + 1 }).resize({ width: 900, height: 1100, fit: 'inside', withoutEnlargement: true }).png().toFile(`public/images/${name}-black.png`);
  }
  await sharp(`public/images/${name}.png`).webp({ quality: 90, alphaQuality: 100, effort: 5 }).toFile(`public/images/${name}.webp`);
  if (name !== 'varsity') await sharp(`public/images/${name}-black.png`).webp({ quality: 90, alphaQuality: 100, effort: 5 }).toFile(`public/images/${name}-black.webp`);
  console.log(`Prepared ${name}: ${Math.round(tail / (w * h) * 100)}% background removed.`);
}
