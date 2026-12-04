/**
 * Mesure le poids des fichiers de la maquette de déplacement et inscrit data-poids-ko.
 */
import { readFile, writeFile, stat } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const racine = join(dirname(fileURLToPath(import.meta.url)), '..');
const assets = [
  'deplacement.html',
  'deplacement.css',
  'deplacement.js',
  'style.css',
  'js/deplacement/donnees.js',
  'js/deplacement/grille.js',
  'js/deplacement/propositions.js',
  'js/deplacement/reparations.js',
  'js/deplacement/epingles.js',
  'js/deplacement/forcage.js',
  'js/deplacement/brouillon.js',
  'js/deplacement/consultation.js',
  'js/deplacement/geste.js',
  'js/deplacement/chrome.js',
];

let brut = 0;
let gzip = 0;
for (const f of assets) {
  const buf = await readFile(join(racine, f));
  brut += buf.length;
  gzip += gzipSync(buf, { level: 1 }).length;
  console.log(`${f}\t${buf.length}\tgz1=${gzipSync(buf, { level: 1 }).length}`);
}

const ko = Math.round((gzip / 1024) * 10) / 10;
console.log(`total brut=${brut} gzip1=${gzip} (~${ko} Ko)`);

const htmlPath = join(racine, 'deplacement.html');
let html = await readFile(htmlPath, 'utf8');
html = html.replace(
  /data-poids-ko="[^"]*"/,
  `data-poids-ko="${ko}"`,
);
await writeFile(htmlPath, html);
console.log(`inscrit data-poids-ko="${ko}" dans deplacement.html`);
