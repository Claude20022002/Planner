#!/usr/bin/env node
/**
 * Rôle : extrait les blocs ```mermaid des fichiers du cahier vers build/figures/<sha1>.mmd.
 * Le nom est l'empreinte SHA-1 du texte du bloc, la même que calcule gabarit/cdc.lua : une figure
 * inchangée n'est pas rendue deux fois. Écrit la liste des figures à rendre sur la sortie standard.
 * Lancement : node figures.mjs (depuis docs/cahier-des-charges)
 */
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dossier = path.dirname(fileURLToPath(import.meta.url));
const sortie = path.join(dossier, 'build', 'figures');
fs.mkdirSync(sortie, { recursive: true });

export const fichiersMarkdown = () =>
  fs.readdirSync(dossier).filter((f) => /^(\d\d|A)-.*\.md$/.test(f)).sort();

const aRendre = [];
for (const fichier of fichiersMarkdown()) {
  const texte = fs.readFileSync(path.join(dossier, fichier), 'utf8').replace(/\r\n/g, '\n');
  for (const m of texte.matchAll(/^```mermaid\n([\s\S]*?)\n```$/gm)) {
    const h = createHash('sha1').update(m[1]).digest('hex');
    fs.writeFileSync(path.join(sortie, `${h}.mmd`), m[1] + '\n');
    if (!fs.existsSync(path.join(sortie, `${h}.png`))) aRendre.push(h);
  }
}
console.log(aRendre.join('\n'));
