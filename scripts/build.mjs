import { mkdirSync, copyFileSync, readFileSync, writeFileSync, readdirSync } from 'node:fs';
mkdirSync('dist', { recursive: true });
for (const f of ['index.html', 'manifest.webmanifest', 'sw.js']) copyFileSync(f, 'dist/' + f);
for (const f of readdirSync('icons')) {
  if (f.endsWith('.png.b64')) {
    writeFileSync('dist/' + f.replace(/\.b64$/, ''), Buffer.from(readFileSync('icons/' + f, 'utf8'), 'base64'));
  }
}
console.log('build ok');
