import { mkdirSync, rmSync, copyFileSync, readFileSync, writeFileSync, readdirSync } from 'node:fs';

// data/links.csv se data/backup.mjs banao. Ye backup tab kaam aata hai jab
// Google Sheet load na ho, aur un reels ke liye jo abhi Sheet mein nahi gayin.
function parseCSV(text) {
  const rows = [];
  let row = [], cur = '', inQ = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQ) {
      if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else inQ = false; }
      else cur += c;
    } else if (c === '"') inQ = true;
    else if (c === ',') { row.push(cur); cur = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(cur); cur = ''; rows.push(row); row = [];
    } else cur += c;
  }
  if (cur || row.length) { row.push(cur); rows.push(row); }
  const head = rows.shift();
  if (!head) return [];
  return rows
    .filter((r) => r.length > 1 && r[5])
    .map((r) => { const o = {}; head.forEach((h, i) => { o[h.trim()] = r[i] || ''; }); return o; });
}

const backup = parseCSV(readFileSync('data/links.csv', 'utf8'));
writeFileSync(
  'data/backup.mjs',
  '// Ye file scripts/build.mjs khud banata hai data/links.csv se. Haath se mat badlo.\n' +
    'export const BACKUP = ' + JSON.stringify(backup, null, 1) + ';\n'
);
console.log('backup rows:', backup.length);

// Static files dist mein. Homepage aur reel pages api/render.js server par
// banata hai (SEO ke liye poora HTML), is liye dist mein index.html nahi hai.
rmSync('dist', { recursive: true, force: true });
mkdirSync('dist', { recursive: true });
for (const f of ['manifest.webmanifest', 'sw.js', 'robots.txt', '404.html']) {
  copyFileSync(f, 'dist/' + f);
}
for (const f of readdirSync('icons')) {
  if (f.endsWith('.png.b64')) {
    writeFileSync('dist/' + f.replace(/\.b64$/, ''), Buffer.from(readFileSync('icons/' + f, 'utf8'), 'base64'));
  }
}
console.log('build ok');
