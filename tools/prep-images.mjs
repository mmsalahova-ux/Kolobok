// Prepares site images from raw/*.webp (the owner's originals). Run: node tools/prep-images.mjs
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';
mkdirSync('src/assets/img', { recursive: true });

const art = { 3: 'alice', 4: 'rabbit', 5: 'ring', 6: 'potter', 7: 'narnia', 8: 'andersen', 9: 'russian', 10: 'nutcracker', 11: 'frog' };
const PAPER = [246, 227, 220]; // the one paper colour of the whole site (#F6E3DC, powder pink)
for (const [n, name] of Object.entries(art)) {
  const img = sharp(`raw/${n}.webp`);
  const m = await img.metadata();
  const w = Math.min(m.width, 1800);
  // every illustration has its own paper tone: scale the channels so its paper matches the site paper exactly
  const patch = await sharp(`raw/${n}.webp`).extract({ left: 10, top: 10, width: 120, height: 120 }).resize(1, 1).removeAlpha().raw().toBuffer();
  const gain = [0, 1, 2].map((i) => PAPER[i] / patch[i]);
  await sharp(`raw/${n}.webp`).resize({ width: w }).linear(gain, [0, 0, 0]).webp({ quality: 84 }).toFile(`src/assets/img/${name}.webp`);
  await sharp(`raw/${n}.webp`).resize({ width: 900 }).linear(gain, [0, 0, 0]).webp({ quality: 80 }).toFile(`src/assets/img/${name}-sm.webp`);
  const { data } = await sharp(`raw/${n}.webp`).resize(8, 8, { fit: 'fill' }).raw().toBuffer({ resolveWithObject: true });
  console.log(name, m.width + 'x' + m.height, 'top-left px', [...data.slice(0, 3)], 'left-mid px', [...data.slice(8 * 3 * 4, 8 * 3 * 4 + 3)]);
}

// ---- Logo: mascot from image 1, wordmark from image 2 ----
const BG1 = await sampleBg('raw/1.webp'); const BG2 = await sampleBg('raw/2.webp');
async function sampleBg(f) { const { data } = await sharp(f).extract({ left: 5, top: 5, width: 4, height: 4 }).raw().toBuffer({ resolveWithObject: true }); return [data[0], data[1], data[2]]; }
console.log('bg1', BG1, 'bg2', BG2);

// Mascot: flood-fill background from the border, feather the matte
{
  const box = { left: 28, top: 392, width: 450, height: 470 };
  const { data, info } = await sharp('raw/1.webp').extract(box).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = info;
  const dist = (i) => Math.hypot(data[i] - BG1[0], data[i + 1] - BG1[1], data[i + 2] - BG1[2]);
  const bg = new Uint8Array(W * H);
  const stack = [];
  for (let x = 0; x < W; x++) { stack.push(x, (H - 1) * W + x); }
  for (let y = 0; y < H; y++) { stack.push(y * W, y * W + W - 1); }
  while (stack.length) {
    const p = stack.pop();
    if (bg[p]) continue;
    if (dist(p * 3) > 26) continue;
    bg[p] = 1;
    const x = p % W, y = (p / W) | 0;
    if (x > 0) stack.push(p - 1); if (x < W - 1) stack.push(p + 1);
    if (y > 0) stack.push(p - W); if (y < H - 1) stack.push(p + W);
  }
  // keep only the largest foreground blob (drops neighbouring letter fragments)
  const lab = new Int32Array(W * H); let best = 0, bestSize = 0, id = 0;
  for (let p0 = 0; p0 < W * H; p0++) { if (bg[p0] || lab[p0]) continue; id++; let size = 0; const st = [p0]; lab[p0] = id; while (st.length) { const p = st.pop(); size++; const x = p % W, y = (p / W) | 0; for (const q of [x > 0 ? p - 1 : -1, x < W - 1 ? p + 1 : -1, y > 0 ? p - W : -1, y < H - 1 ? p + W : -1]) { if (q >= 0 && !bg[q] && !lab[q]) { lab[q] = id; st.push(q); } } } if (size > bestSize) { bestSize = size; best = id; } }
  for (let p = 0; p < W * H; p++) if (lab[p] && lab[p] !== best) bg[p] = 1;
  const alpha = Buffer.alloc(W * H);
  for (let p = 0; p < W * H; p++) alpha[p] = bg[p] ? 0 : 255;
  const sb = await sharp(alpha, { raw: { width: W, height: H, channels: 1 } }).blur(0.9).raw().toBuffer({ resolveWithObject: true }); const sc = sb.info.channels; const soft = Buffer.alloc(W * H); for (let p = 0; p < W * H; p++) soft[p] = sb.data[p * sc];
  const out = Buffer.alloc(W * H * 4);
  for (let p = 0; p < W * H; p++) { out[p * 4] = data[p * 3]; out[p * 4 + 1] = data[p * 3 + 1]; out[p * 4 + 2] = data[p * 3 + 2]; out[p * 4 + 3] = soft[p] < 128 ? Math.round(soft[p] * 0.9) : Math.min(255, soft[p] * 1.1); }
  await sharp(out, { raw: { width: W, height: H, channels: 4 } }).trim({ threshold: 0 }).webp({ quality: 92, alphaQuality: 100 }).toFile('src/assets/img/logo-mascot.webp');
}

// Wordmark: ink alpha from luminance, recoloured to the logo brown
{
  const box = { left: 394, top: 480, width: 836, height: 280 };
  const { data, info } = await sharp('raw/2.webp').extract(box).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = info;
  const lum = (r, g, b) => 0.299 * r + 0.587 * g + 0.114 * b;
  const bgL = lum(...BG2); const inkL = 55;
  const ink = [74, 38, 16];
  const out = Buffer.alloc(W * H * 4);
  for (let p = 0; p < W * H; p++) {
    const l = lum(data[p * 3], data[p * 3 + 1], data[p * 3 + 2]);
    const a = Math.max(0, Math.min(1, (bgL - l) / (bgL - inkL)));
    out[p * 4] = ink[0]; out[p * 4 + 1] = ink[1]; out[p * 4 + 2] = ink[2]; out[p * 4 + 3] = Math.round(a * 255);
  }
  await sharp(out, { raw: { width: W, height: H, channels: 4 } }).trim({ threshold: 0 }).png().toFile('src/assets/img/logo-word.png');
  await sharp('src/assets/img/logo-word.png').webp({ quality: 95, alphaQuality: 100 }).toFile('src/assets/img/logo-word.webp');
}
const a = await sharp('src/assets/img/logo-mascot.webp').metadata(); const b = await sharp('src/assets/img/logo-word.webp').metadata();
console.log('mascot', a.width, a.height, 'word', b.width, b.height);

// ---- Ring: square crop centred on the ring's hole, luminance matte (background is near-black) ----
{
  const box = { left: 897, top: 366, width: 1100, height: 1100 };
  const { data, info } = await sharp('raw/5.webp').extract(box).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H, channels: c } = info;
  const out = Buffer.alloc(W * H * 4);
  for (let p = 0; p < W * H; p++) {
    const r = data[p * c], g = data[p * c + 1], b = data[p * c + 2];
    const l = Math.max(r, g, b);
    const a = Math.max(0, Math.min(1, (l - 16) / 40));
    // un-premultiply towards the bright colour so edges don't turn grey
    out[p * 4] = r; out[p * 4 + 1] = g; out[p * 4 + 2] = b; out[p * 4 + 3] = Math.round(a * 255);
  }
  await sharp(out, { raw: { width: W, height: H, channels: 4 } }).resize({ width: 1000 }).webp({ quality: 90, alphaQuality: 95 }).toFile('src/assets/img/ring-cut.webp');
  await sharp(out, { raw: { width: W, height: H, channels: 4 } }).resize({ width: 560 }).webp({ quality: 88, alphaQuality: 95 }).toFile('src/assets/img/ring-cut-sm.webp');
}

// ---- Cream wordmark for dark backgrounds ----
{
  const { data, info } = await sharp('src/assets/img/logo-word.png').raw().toBuffer({ resolveWithObject: true });
  const c = info.channels;
  for (let p = 0; p < info.width * info.height; p++) { data[p * c] = 244; data[p * c + 1] = 233; data[p * c + 2] = 210; }
  await sharp(data, { raw: { width: info.width, height: info.height, channels: c } }).webp({ quality: 95, alphaQuality: 100 }).toFile('src/assets/img/logo-word-cream.webp');
}

// ---- Ring letters only: the glowing orange script as its own transparent layer ----
{
  const { data, info } = await sharp('src/assets/img/ring-cut.webp').ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const c = info.channels;
  const out = Buffer.alloc(info.width * info.height * 4);
  const cl = (x) => Math.max(0, Math.min(1, x));
  for (let p = 0; p < info.width * info.height; p++) {
    const r = data[p * c], g = data[p * c + 1], b = data[p * c + 2], a0 = data[p * c + 3] / 255;
    // the script is the brightest, most saturated orange-yellow of the picture
    const lum = cl((r - 205) / 45) * cl((r - b - 140) / 60) * cl((g - 95) / 60);
    out[p * 4] = Math.min(255, r * 1.05); out[p * 4 + 1] = Math.min(255, g * 1.0); out[p * 4 + 2] = b;
    out[p * 4 + 3] = Math.round(255 * lum * a0);
  }
  await sharp(out, { raw: { width: info.width, height: info.height, channels: 4 } }).webp({ quality: 88, alphaQuality: 95 }).toFile('src/assets/img/ring-letters.webp');
  await sharp(out, { raw: { width: info.width, height: info.height, channels: 4 } }).flatten({ background: '#0d0d0b' }).resize(600).png().toFile('raw/_letters-check.png');
}

// ---- Ring texture without transparency: the hole and the outside are smeared from the band, so it can slide under a fixed outline ----
{
  const { data, info } = await sharp('src/assets/img/ring-cut.webp').ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height, N = W * H;
  const pre = Buffer.alloc(N * 3), al = Buffer.alloc(N);
  for (let p = 0; p < N; p++) { const solid = data[p * 4 + 3] > 215 && data[p * 4] + data[p * 4 + 1] > 150 ? 1 : 0; pre[p * 3] = data[p * 4] * solid; pre[p * 3 + 1] = data[p * 4 + 1] * solid; pre[p * 3 + 2] = data[p * 4 + 2] * solid; al[p] = solid * 255; }
  const out = Buffer.alloc(N * 3);
  const filled = new Uint8Array(N);
  // keep the original where it is opaque
  for (let p = 0; p < N; p++) if (data[p * 4 + 3] > 215 && data[p * 4] + data[p * 4 + 1] > 150) { filled[p] = 1; out[p * 3] = data[p * 4]; out[p * 3 + 1] = data[p * 4 + 1]; out[p * 3 + 2] = data[p * 4 + 2]; }
  for (const sigma of [6, 14, 30, 60, 120, 240]) {
    const bc = await sharp(pre, { raw: { width: W, height: H, channels: 3 } }).blur(sigma).raw().toBuffer();
    const ba = await sharp(al, { raw: { width: W, height: H, channels: 1 } }).blur(sigma).raw().toBuffer({ resolveWithObject: true });
    const ac = ba.info.channels;
    for (let p = 0; p < N; p++) {
      if (filled[p]) continue;
      const a = ba.data[p * ac];
      if (a > 6) { out[p * 3] = Math.min(255, (bc[p * 3] * 255) / a); out[p * 3 + 1] = Math.min(255, (bc[p * 3 + 1] * 255) / a); out[p * 3 + 2] = Math.min(255, (bc[p * 3 + 2] * 255) / a); filled[p] = 1; }
    }
  }
  for (let p = 0; p < N; p++) if (!filled[p]) { out[p * 3] = 120; out[p * 3 + 1] = 80; out[p * 3 + 2] = 20; }
  await sharp(out, { raw: { width: W, height: H, channels: 3 } }).webp({ quality: 88 }).toFile('src/assets/img/ring-fill.webp');
  await sharp(out, { raw: { width: W, height: H, channels: 3 } }).resize(500).png().toFile('raw/_fill-check.png');
}

// ---- Ring outline mask: the band only (dark haze inside the hole is cut away) ----
{
  const { data, info } = await sharp('src/assets/img/ring-cut.webp').ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const N = info.width * info.height;
  const out = Buffer.alloc(N * 4);
  const cl = (x) => Math.max(0, Math.min(1, x));
  for (let p = 0; p < N; p++) {
    const mx = Math.max(data[p * 4], data[p * 4 + 1], data[p * 4 + 2]);
    const a = cl((mx - 66) / 26) * (data[p * 4 + 3] / 255);
    out[p * 4] = 255; out[p * 4 + 1] = 255; out[p * 4 + 2] = 255; out[p * 4 + 3] = Math.round(a * 255);
  }
  await sharp(out, { raw: { width: info.width, height: info.height, channels: 4 } }).blur(0.8).webp({ quality: 90, alphaQuality: 95 }).toFile('src/assets/img/ring-mask.webp');
}
