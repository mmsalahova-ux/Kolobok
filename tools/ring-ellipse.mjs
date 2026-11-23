// Fits an ellipse to the ring's hole (the transparent region enclosed by the band). Prints centre, axes, angle.
import sharp from 'sharp';
const { data, info } = await sharp('src/assets/img/ring-cut.webp').resize(500, 500).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height, c = info.channels;
const low = (p) => data[p * c + 3] < 40;
const seen = new Uint8Array(W * H);
// flood from the border over transparent pixels = outside; the rest transparent = hole
const st = [];
for (let x = 0; x < W; x++) { st.push(x, (H - 1) * W + x); }
for (let y = 0; y < H; y++) { st.push(y * W, y * W + W - 1); }
while (st.length) { const p = st.pop(); if (seen[p] || !low(p)) continue; seen[p] = 1; const x = p % W, y = (p / W) | 0; if (x > 0) st.push(p - 1); if (x < W - 1) st.push(p + 1); if (y > 0) st.push(p - W); if (y < H - 1) st.push(p + W); }
let n = 0, sx = 0, sy = 0;
for (let p = 0; p < W * H; p++) if (low(p) && !seen[p]) { n++; sx += p % W; sy += (p / W) | 0; }
const cx = sx / n, cy = sy / n; let sxx = 0, syy = 0, sxy = 0;
for (let p = 0; p < W * H; p++) if (low(p) && !seen[p]) { const dx = (p % W) - cx, dy = ((p / W) | 0) - cy; sxx += dx * dx; syy += dy * dy; sxy += dx * dy; }
sxx /= n; syy /= n; sxy /= n;
const tr = sxx + syy, det = sxx * syy - sxy * sxy, l1 = tr / 2 + Math.sqrt(tr * tr / 4 - det), l2 = tr / 2 - Math.sqrt(tr * tr / 4 - det);
const angle = 0.5 * Math.atan2(2 * sxy, sxx - syy);
console.log(JSON.stringify({ holePixels: n, cx: cx / W, cy: cy / H, ratio: Math.sqrt(l2 / l1), angleDeg: angle * 180 / Math.PI }));
