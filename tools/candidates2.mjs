import sharp from 'sharp';
import { mkdirSync } from 'node:fs';
const UA = 'KolobokPortfolio/1.0 (personal design project)';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function get(url, json) { for (let a = 0; a < 6; a++) { await sleep(2500 + a * 4000); const r = await fetch(url, { headers: { 'User-Agent': UA } }); if (r.ok) { if (!json) return Buffer.from(await r.arrayBuffer()); const t = await r.text(); try { return JSON.parse(t); } catch {} } } throw new Error('failed ' + url); }
const list = process.argv.slice(2);
mkdirSync('raw/candidates', { recursive: true });
const tiles = [];
for (const title of list) {
  const j = await get(`https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=500&titles=${encodeURIComponent(title)}`, true);
  const info = Object.values(j.query.pages)[0].imageinfo?.[0];
  if (!info) { console.log('NOT FOUND', title); continue; }
  const buf = await get(info.thumburl, false);
  tiles.push(await sharp(buf).resize(300, 400, { fit: 'contain', background: '#ffffff' }).flatten({ background: '#fff' }).png().toBuffer());
  console.log(tiles.length, title, info.extmetadata?.LicenseShortName?.value);
}
await sharp({ create: { width: tiles.length * 310 + 10, height: 410, channels: 3, background: '#f3e2c4' } }).composite(tiles.map((t, i) => ({ input: t, left: 10 + i * 310, top: 5 }))).jpeg({ quality: 85 }).toFile('raw/candidates/_sheet2.jpg');
