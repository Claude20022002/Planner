#!/usr/bin/env node
/**
 * Rôle : contrôles du cahier des charges (QUA-18), lancés avant chaque génération du PDF.
 *  1. tout lien ou image relatif pointe un fichier qui existe ;
 *  2. le dépôt est public : aucune adresse IP, aucun nom d'école pilote, aucun fichier de terrain
 *     (dans les parties et dans les deux tableaux produits, etat-modules.md et routes-api.md) ;
 *  3. la somme des limites mémoire écrite en partie 9 est celle de deploy/vps/docker-compose.vps.yml ;
 *  4. chaque tableau « Provenance » de la partie 9 a toutes ses cellules remplies.
 * Lancement : node verifier.mjs (depuis n'importe quel dossier). Code de sortie 1 au premier écart.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dossier = path.dirname(fileURLToPath(import.meta.url));
const racine = path.resolve(dossier, '..', '..');
const erreurs = [];
const fichiers = fs.readdirSync(dossier).filter((f) => /^((\d\d|A)-.*|etat-modules|routes-api)\.md$/.test(f)).sort();

// Motifs interdits : adresses IPv4 (hors boucle locale), école pilote (mêmes motifs que scripts/verifier-neutre.mjs),
// dossier de terrain, chemins de poste.
const IP = /\b(?!127\.0\.0\.1\b|0\.0\.0\.0\b)(?:\d{1,3}\.){3}\d{1,3}\b/;
const NOMS = /HESTIM|hestim\.ma|Stendhal|Gandhi|donnees-terrain|C:\\Users|\/home\/[a-z]|[≥≤≈≠]/i;

for (const f of fichiers) {
  const texte = fs.readFileSync(path.join(dossier, f), 'utf8').replace(/\r\n/g, '\n');
  texte.split('\n').forEach((ligne, i) => {
    if (IP.test(ligne)) erreurs.push(`${f}:${i + 1} : adresse IP`);
    if (NOMS.test(ligne)) erreurs.push(`${f}:${i + 1} : nom ou chemin interdit (${ligne.match(NOMS)[0]})`);
    // Liens et images relatifs, hors blocs de code
    for (const m of ligne.matchAll(/!?\[[^\]]*\]\(([^)\s]+)\)/g)) {
      const cible = m[1];
      if (/^(https?:|mailto:|#)/.test(cible)) continue;
      const chemin = decodeURIComponent(cible.split('#')[0]);
      if (!chemin) continue;
      if (!fs.existsSync(path.resolve(dossier, chemin))) erreurs.push(`${f}:${i + 1} : lien cassé ${cible}`);
    }
  });
}

// 3. Somme des limites mémoire (mem_limit: 512m et memory: 640m)
const compose = fs.readFileSync(path.join(racine, 'deploy/vps/docker-compose.vps.yml'), 'utf8');
let somme = 0;
for (const m of compose.matchAll(/^\s*(?:mem_limit|memory):\s*"?(\d+)([mg])"?\s*$/gm)) {
  somme += Number(m[1]) * (m[2] === 'g' ? 1024 : 1);
}
const partie9 = fichiers.find((f) => f.startsWith('09-'));
if (partie9) {
  const t9 = fs.readFileSync(path.join(dossier, partie9), 'utf8').replace(/\r\n/g, '\n');
  const marque = t9.match(/<!--\s*somme-limites-mio:\s*(\d+)\s*-->/);
  if (!marque) erreurs.push(`${partie9} : marque « somme-limites-mio » absente`);
  else if (Number(marque[1]) !== somme) erreurs.push(`${partie9} : somme des limites écrite ${marque[1]} Mio, le compose donne ${somme} Mio`);
  // 4. Tableaux à colonne « Provenance » : aucune cellule vide
  const lignes = t9.split('\n');
  for (let i = 0; i < lignes.length; i++) {
    if (!/^\|.*Provenance.*\|/i.test(lignes[i])) continue;
    const entete = lignes[i].split('|').slice(1, -1).map((c) => c.trim());
    const col = entete.findIndex((c) => /^Provenance$/i.test(c));
    for (let j = i + 2; j < lignes.length && lignes[j].startsWith('|'); j++) {
      const cellule = (lignes[j].split('|').slice(1, -1)[col] || '').trim();
      if (!cellule) erreurs.push(`${partie9}:${j + 1} : provenance vide`);
    }
  }
}

if (erreurs.length) {
  console.error(erreurs.join('\n'));
  console.error(`\n${erreurs.length} écart(s).`);
  process.exit(1);
}
console.log(`Cahier : ${fichiers.length} fichiers contrôlés, limites mémoire ${somme} Mio. Aucun écart.`);
