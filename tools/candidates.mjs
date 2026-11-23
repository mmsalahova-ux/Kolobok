// Builds a contact sheet of public-domain candidates from Wikimedia Commons into raw/candidates/ (preview only).
import sharp from 'sharp';
import { mkdirSync, writeFileSync } from 'node:fs';

const UA = 'KolobokPortfolio/1.0 (personal design project)';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function get(url, json) {
  for (let a = 0; a < 6; a++) {
    await sleep(2500 + a * 4000);
    const r = await fetch(url, { headers: { 'User-Agent': UA } });
    if (r.ok) { if (!json) return Buffer.from(await r.arrayBuffer()); const t = await r.text(); try { return JSON.parse(t); } catch { /* rate limited */ } }
  }
  throw new Error('failed ' + url);
}
const items = [
  ['Алиса в Стране чудес', 'File:Alice par John Tenniel 30.png', 'Дж. Тенниел, 1865'],
  ['Алиса в Зазеркалье', 'File:Jabberwocky.jpg', 'Дж. Тенниел, 1871'],
  ['Сказки Андерсена', 'File:MU KPB 043 - Edmund Dulac - Stories from Hans Andersen - 0079.jpg', 'Э. Дюлак, 1911'],
  ['Русские сказки', 'File:Russian Wonder Tales 010.jpg', 'И. Билибин'],
  ['Сказки Пушкина', 'File:The Tale of Tsar Saltan (Bilibin, 1905) - Buyan Island.jpg', 'И. Билибин, 1905'],
  ['Питер Пэн', 'File:Houghton Typ 905.12.7265 - Arthur Rackham, Peter Pan in Kensington Gardens.jpg', 'А. Рэкхем, 1906'],
  ['Сказки Перро', 'File:Puss in Boots (136548352).jpg', 'Г. Доре'],
  ['Сказки братьев Гримм', 'File:Hansel-and-gretel-rackham.jpg', 'А. Рэкхем'],
  ['Приключения Пиноккио', 'File:Pinocchio.jpg', 'Э. Маццанти, 1883'],
  ['Сказки тысячи и одной ночи', 'File:Sinbad the sailor & other stories from the Arabian nights - Dulac frontispiece.jpg', 'Э. Дюлак, 1914'],
  ['Дон Кихот', 'File:Don Quixote 1.jpg', 'Г. Доре'],
  ['Приключения Тома Сойера', 'File:Tom Sawyer 1876 frontispiece.jpg', 'Т. Уильямс, 1876'],
];

mkdirSync('raw/candidates', { recursive: true });
const W = 360, H = 480, PAD = 24, LABEL = 70, COLS = 4;
const tiles = [];
const manifest = [];
for (const [ru, title, credit] of items) {
  const api = `https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=700&titles=${encodeURIComponent(title)}`;
  const j = await get(api, true);
  const page = Object.values(j.query.pages)[0];
  const info = page.imageinfo?.[0];
  if (!info) { console.log('NOT FOUND', title); continue; }
  const buf = await get(info.thumburl, false);
  const tile = await sharp(buf).resize(W, H, { fit: 'contain', background: '#f3e2c4' }).flatten({ background: '#f3e2c4' }).png().toBuffer();
  const safe = ru.replace(/[^\wа-яё]+/gi, '_');
  writeFileSync(`raw/candidates/${safe}.jpg`, await sharp(buf).flatten({ background: '#fff' }).jpeg({ quality: 85 }).toBuffer());
  const lic = info.extmetadata?.LicenseShortName?.value ?? '';
  manifest.push({ book: ru, commons: title, page: info.descriptionurl, license: lic, credit });
  tiles.push({ ru, credit, tile });
  console.log('ok', ru, lic);
}
const rows = Math.ceil(tiles.length / COLS);
const sheet = sharp({ create: { width: COLS * (W + PAD) + PAD, height: rows * (H + LABEL + PAD) + PAD, channels: 3, background: '#f3e2c4' } });
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const comp = [];
tiles.forEach((t, i) => {
  const x = PAD + (i % COLS) * (W + PAD), y = PAD + Math.floor(i / COLS) * (H + LABEL + PAD);
  comp.push({ input: t.tile, left: x, top: y });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${LABEL}"><text x="0" y="28" font-family="Georgia, serif" font-size="22" font-weight="700" fill="#0f0f0f">${esc(t.ru)}</text><text x="0" y="56" font-family="Arial, sans-serif" font-size="17" fill="#444">${esc(t.credit)}</text></svg>`;
  comp.push({ input: Buffer.from(svg), left: x, top: y + H + 8 });
});
await sheet.composite(comp).jpeg({ quality: 88 }).toFile('raw/candidates/_sheet.jpg');
writeFileSync('raw/candidates/_sources.json', JSON.stringify(manifest, null, 2));
