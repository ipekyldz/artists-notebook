// Çeviri denetimi:
//  1) Bileşenlerde t() dışında kalmış Türkçe görünen metinleri listeler (yorumlar hariç).
//  2) t('…') ile kullanılan her metnin en.js sözlüğünde karşılığı olup olmadığına bakar.
// Kullanım: node scripts/i18n-check.mjs [dosya…]
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
const all = walk(join(root, 'src')).filter((f) => /\.(jsx?|mjs)$/.test(f) && !/\/i18n\/|\.en\.js$|\/data\/(weeks|guide|privacy|ideas)\.js$|\/lib\/themes\.js$/.test(f));
const files = process.argv.slice(2).length ? process.argv.slice(2).map((f) => join(root, f)) : all;

const TR = /[çğıöşüÇĞİÖŞÜ]|\b(ve|bir|bu|ile|için|gün|hafta|yaz|sil|kapat|aç|resim|renk|tarih|saat)\b/i;
const stripComments = (s) => s.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' ')).replace(/(^|[^:'"`])\/\/.*$/gm, (m, a) => a + ' '.repeat(m.length - a.length));
const lineOf = (s, i) => s.slice(0, i).split('\n').length;

let suspects = 0;
for (const f of files) {
  const src = stripComments(readFileSync(f, 'utf8'));
  const hits = [];
  // JSX metin düğümleri
  for (const m of src.matchAll(/>([^<>{}]*[A-Za-zçğıöşüÇĞİÖŞÜ][^<>{}]*)</g)) {
    const text = m[1].trim();
    const looksLikeWords = TR.test(text) || /[a-zçğıöşü]{3,}\s+[a-zçğıöşü]{2,}/i.test(text) || /^[A-ZÇĞİÖŞÜ][a-zçğıöşü]{2,}$/.test(text);
    if (looksLikeWords && !/=>|&&|\|\||===/.test(text)) hits.push([lineOf(src, m.index), text]);
  }
  // Tırnaklı metinler (t( ... ) içindekiler hariç)
  for (const m of src.matchAll(/(['"`])((?:\\.|(?!\1).)*?)\1/g)) {
    const text = m[2];
    if (!TR.test(text) || !/[çğıöşüÇĞİÖŞÜ]/.test(text)) continue;
    const before = src.slice(Math.max(0, m.index - 3), m.index);
    if (/t\($|t\(\s*$/.test(before)) continue;
    if (/console\.(warn|error|log)\($|Error\($/.test(src.slice(Math.max(0, m.index - 16), m.index))) continue;
    hits.push([lineOf(src, m.index), text]);
  }
  if (hits.length) {
    suspects += hits.length;
    console.log(`\n${f.replace(root, '')}`);
    for (const [l, t] of hits.sort((a, b) => a[0] - b[0])) console.log(`  ${l}: ${t.slice(0, 110)}`);
  }
}

// Sözlükte karşılığı olmayan t() metinleri
const en = (await import(pathToFileURL(join(root, 'src/i18n/en.js')).href)).default;
const used = new Map();
const keyFiles = [...all, join(root, 'src/lib/themes.js')];
for (const f of keyFiles) {
  const src = readFileSync(f, 'utf8');
  for (const m of src.matchAll(/\bt\(\s*(['"`])((?:\\.|(?!\1).)*?)\1/g)) {
    const key = m[2].replace(/\\'/g, "'").replace(/\\"/g, '"');
    if (!used.has(key)) used.set(key, f.replace(root, ''));
  }
}
// t(değişken) ile çevrilen dinamik anahtarlar: ruh hâli renkleri ve randevu hisleri
for (const m of readFileSync(join(root, 'src/lib/palette.js'), 'utf8').matchAll(/mood\('\w+', '([^']+)'/g)) used.set(m[1], 'src/lib/palette.js');
const moods = readFileSync(join(root, 'src/components/ArtistDate.jsx'), 'utf8').match(/const MOODS = \[([^\]]+)\]/);
for (const m of moods[1].matchAll(/'([^']+)'/g)) used.set(m[1], 'src/components/ArtistDate.jsx');
const missing = [...used].filter(([k]) => !(k in en));
const unused = Object.keys(en).filter((k) => !used.has(k));
console.log(`\nŞüpheli (t dışında) metin: ${suspects}`);
console.log(`t() ile kullanılan metin: ${used.size} · sözlükte eksik: ${missing.length} · kullanılmayan sözlük girdisi: ${unused.length}`);
if (process.env.LIST) {
  for (const [k, f] of missing) console.log(`  EKSİK  ${f}: ${k}`);
  for (const k of unused) console.log(`  FAZLA  ${k}`);
}
