// Đóng gói src/ thành một file HTML duy nhất: goi-ten-hoc-sinh.html
// Ảnh trong src/assets/ (tên file = khóa hình, ví dụ ghost.png) được nhúng sẵn vào file.
const fs = require('fs');
const path = require('path');

const SRC = path.join(__dirname, 'src');
const OUT = path.join(__dirname, 'goi-ten-hoc-sinh.html');
const MIME = { '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml', '.gif': 'image/gif' };

// 1. Ảnh nhân vật -> src/builtin-assets.js
const assetsDir = path.join(SRC, 'assets');
const assets = {};
if (fs.existsSync(assetsDir)) {
  for (const f of fs.readdirSync(assetsDir).sort()) {
    const ext = path.extname(f).toLowerCase();
    if (!MIME[ext]) continue;
    const key = path.basename(f, ext);
    assets[key] = `data:${MIME[ext]};base64,` + fs.readFileSync(path.join(assetsDir, f)).toString('base64');
    console.log('  nhúng ảnh:', f);
  }
}
fs.writeFileSync(path.join(SRC, 'builtin-assets.js'), 'window.BUILTIN_ASSETS = ' + JSON.stringify(assets, null, 1) + ';\n');

// 2. Gộp CSS và JS vào HTML
let html = fs.readFileSync(path.join(SRC, 'index.html'), 'utf8');
html = html.replace(/<link rel="stylesheet" href="([^"]+)">/g, (_, href) =>
  `<style>\n${fs.readFileSync(path.join(SRC, href), 'utf8')}</style>`);
html = html.replace(/<script src="([^"]+)"><\/script>/g, (_, src) => {
  const code = fs.readFileSync(path.join(SRC, src), 'utf8').replace(/<\/script/gi, '<\\/script').replace(/\uFFFD/g, '\\uFFFD');
  return `<script>/* ${src} */\n${code}\n</script>`;
});
fs.writeFileSync(OUT, html);
fs.writeFileSync(path.join(__dirname, 'index.html'), html); // cho GitHub Pages
console.log(`Đã tạo ${path.basename(OUT)} (${(fs.statSync(OUT).size / 1024).toFixed(0)} KB)`);
