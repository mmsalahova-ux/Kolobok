// Downloads public-domain illustrations from Wikimedia Commons and prepares them as cover plates.
// Run: node tools/covers.mjs   (output: src/assets/covers/<book id>.webp and CREDITS.md)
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

// id of the book, Commons file, how to crop (trim = cut white margins, frac = [left, top, right, bottom] as fractions), credit
const items = [
  ['alice-1', 'File:Alice par John Tenniel 30.png', { trim: true }, 'Алиса в Стране чудес', 'Джон Тенниел, 1865'],
  ['alice-2', 'File:Jabberwocky.jpg', { trim: true }, 'Алиса в Зазеркалье', 'Джон Тенниел, 1871'],
  ['andersen-1', 'File:MU KPB 043 - Edmund Dulac - Stories from Hans Andersen - 0203.jpg', { frac: [0.15, 0.14, 0.86, 0.84] }, 'Сказки Андерсена', 'Эдмунд Дюлак, 1911'],
  ['russian-1', 'File:Russian Wonder Tales 010.jpg', {}, 'Русские сказки', 'Иван Билибин'],
  ['rusLit-1', 'File:The Tale of Tsar Saltan (Bilibin, 1905) - The Wave.jpg', { frac: [0.05, 0.1, 0.95, 0.8] }, 'Сказки Пушкина', 'Иван Билибин, 1905'],
  ['english-other-2', 'File:Houghton Typ 905.12.7265 - Arthur Rackham, Peter Pan in Kensington Gardens.jpg', { frac: [0.1, 0.1, 0.9, 0.86] }, 'Питер Пэн', 'Артур Рэкхем, 1906'],
  ['tales-2', 'File:Puss in Boots (136548352).jpg', { trim: true }, 'Сказки Шарля Перро', 'Гюстав Доре'],
  ['tales-1', 'File:Hansel-and-gretel-rackham.jpg', {}, 'Сказки братьев Гримм', 'Артур Рэкхем'],
  ['classics-8', 'File:Pinocchio.jpg', { trim: true }, 'Приключения Пиноккио', 'Энрико Маццанти, 1883'],
  ['tales-5', 'File:Sinbad the sailor & other stories from the Arabian nights - Dulac frontispiece.jpg', { frac: [0.06, 0.06, 0.94, 0.94] }, 'Сказки тысячи и одной ночи', 'Эдмунд Дюлак, 1914'],
  ['classics-1', 'File:Don Quixote 1.jpg', { trim: true }, 'Дон Кихот', 'Гюстав Доре'],
  ['classics-4', 'File:Tom Sawyer 1876 frontispiece.jpg', { frac: [0.08, 0.06, 0.92, 0.94] }, 'Приключения Тома Сойера', 'Тру Уильямс, 1876'],
];

mkdirSync('src/assets/covers', { recursive: true });
const credits = ['# Иллюстрации на обложках', '', 'Все изображения взяты из Wikimedia Commons и находятся в общественном достоянии (Public domain).', ''];
for (const [id, title, crop, book, credit] of items) {
  const j = await get(`https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=1000&titles=${encodeURIComponent(title)}`, true);
  const info = Object.values(j.query.pages)[0].imageinfo?.[0];
  if (!info) { console.log('NOT FOUND', title); continue; }
  let img = sharp(await get(info.thumburl, false)).flatten({ background: '#ffffff' });
  if (crop.frac) {
    const { width, height } = await img.metadata();
    const [l, t, r, b] = crop.frac;
    img = sharp(await img.extract({ left: Math.round(width * l), top: Math.round(height * t), width: Math.round(width * (r - l)), height: Math.round(height * (b - t)) }).toBuffer());
  }
  if (crop.trim) img = sharp(await img.trim({ threshold: 28 }).toBuffer());
  await img.resize({ width: 600, withoutEnlargement: true }).webp({ quality: 82 }).toFile(`src/assets/covers/${id}.webp`);
  credits.push(`- **${book}**: ${credit}. [${title.replace('File:', '')}](${info.descriptionurl}), ${info.extmetadata?.LicenseShortName?.value ?? ''}`);
  console.log('ok', id, book);
}
writeFileSync('CREDITS.md', credits.join('\n') + '\n');
