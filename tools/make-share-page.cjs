// Assembles dist-share into one HTML page (inline CSS and JS) that can be published next to its assets.
const fs = require('fs');
const dir = 'dist-share/assets/';
const files = fs.readdirSync(dir);
const css = fs.readFileSync(dir + files.find((f) => f.endsWith('.css')), 'utf8');
const js = fs.readFileSync(dir + files.find((f) => f.endsWith('.js') && f.startsWith('index')), 'utf8').split('</script').join('<\/script');
const html = `<title>Kolobok</title>
<meta name="description" content="Kolobok, магазин детской и подростковой литературы.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Alegreya:ital,wght@0,400..900;1,400..900&family=Source+Sans+3:wght@400..700&display=swap">
<style>${css}</style>
<div id="root"></div>
<script>window.__asset=function(f){return f;};</script>
<script type="module">${js}</script>
`;
fs.writeFileSync('dist-share/kolobok-preview.html', html);
const map = {};
for (const f of files) map['assets/' + f] = 'dist-share/assets/' + f;
fs.writeFileSync('dist-share/_files.json', JSON.stringify(map));
console.log(files.length, 'files; page', Math.round(html.length / 1024), 'KB');
