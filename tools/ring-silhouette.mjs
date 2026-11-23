// Fits an ellipse to the whole ring silhouette (hole filled): centre, angle and axis ratio.
import sharp from 'sharp';
const { data, info } = await sharp('src/assets/img/ring-cut.webp').resize(500, 500).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height, c = info.channels;
const low = (p) => data[p * c + 3] < 40;
const out = new Uint8Array(W * H); const st = [];
for (let x = 0; x < W; x++) st.push(x, (H - 1) * W + x);
for (let y = 0; y < H; y++) st.push(y * W, y * W + W - 1);
while (st.length) { const p = st.pop(); if (out[p] || !low(p)) continue; out[p] = 1; const x = p % W, y = (p / W) | 0; if (x > 0) st.push(p - 1); if (x < W - 1) st.push(p + 1); if (y > 0) st.push(p - W); if (y < H - 1) st.push(p + W); }
let n = 0, sx = 0, sy = 0; for (let p = 0; p < W * H; p++) if (!out[p]) { n++; sx += p % W; sy += (p / W) | 0; }
const cx = sx / n, cy = sy / n; let a = 0, b = 0, d = 0;
for (let p = 0; p < W * H; p++) if (!out[p]) { const dx = (p % W) - cx, dy = ((p / W) | 0) - cy; a += dx * dx; b += dy * dy; d += dx * dy; }
a /= n; b /= n; d /= n; const tr = a + b, det = a * b - d * d, l1 = tr / 2 + Math.sqrt(tr * tr / 4 - det), l2 = tr / 2 - Math.sqrt(tr * tr / 4 - det);
console.log(JSON.stringify({ cx: cx / W, cy: cy / H, ratio: Math.sqrt(l2 / l1), angleDeg: 0.5 * Math.atan2(2 * d, a - b) * 180 / Math.PI }));
