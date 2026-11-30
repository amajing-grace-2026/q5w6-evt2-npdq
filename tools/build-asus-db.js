/*
 * build-asus-db.js - ambil data tipe & spesifikasi ASUS dari Katalog Pricelist AP (tanpa harga)
 * Jalankan (WSL):  node tools/build-asus-db.js [path ke pricelist-ap/index.html]
 * Hasil: asus-db.js  ->  SO_ASUS_DB = { date, n, items: [[model, series, cpu, gpu, ram, ssd, layar, kategori], ...] }
 */
const fs = require('fs'), path = require('path');
const src = process.argv[2] || path.join(__dirname, '..', '..', 'pricelist-ap', 'index.html');
const s = fs.readFileSync(src, 'utf8');
const i = s.indexOf('const D=') + 8;
let depth = 0, j = i;
for (; j < s.length; j++) { const ch = s[j]; if (ch === '[') depth++; else if (ch === ']') { depth--; if (!depth) break; } }
const D = JSON.parse(s.slice(i, j + 1));
const hdr = (s.match(/Pricelist reguler[^<]*/) || [''])[0].replace(/&middot;/g, '·').trim();
const items = D.filter(x => ['N', 'R', 'A'].includes(x.s) && x.m)
  .map(x => [x.m, x.se || '', x.c || '', x.g || '', x.r || '', x.d || '', x.l || '', x.s]);
const out = '/* Dibuat otomatis oleh tools/build-asus-db.js dari Katalog Pricelist AP (tanpa harga). Jangan edit manual. */\n' +
  'var SO_ASUS_DB = ' + JSON.stringify({ date: hdr, n: items.length, items }) + ';\n' +
  "if (typeof globalThis !== 'undefined') globalThis.SO_ASUS_DB = SO_ASUS_DB;\n";
fs.writeFileSync(path.join(__dirname, '..', 'asus-db.js'), out);
console.log('asus-db.js:', items.length, 'item,', Math.round(out.length / 1024), 'KB |', hdr);
