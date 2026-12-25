#!/usr/bin/env node
/**
 * Garde-fou du dépôt public (décision du chef du 17 déc. 2026) : aucun secret, aucune donnée réelle
 * (export d'Odoo, liste de personnes, numéro de téléphone) et aucune archive ne part sur GitHub.
 * GitHub bloque déjà à la poussée les jetons des grands fournisseurs (secret scanning, push protection) ;
 * ce script couvre ce qu'il ne voit pas : données personnelles, exports d'école, clés génériques.
 *
 * Lancement :
 *   node scripts/verifier-sensible.mjs            tous les fichiers suivis (CI, job du site)
 *   node scripts/verifier-sensible.mjs --indexe   les fichiers ajoutés au prochain commit (crochet pre-commit)
 * Code de sortie 1 au premier constat ; chaque constat dit le fichier, la ligne et la règle.
 * Une exception se déclare plus bas, avec sa raison : jamais pour une donnée réelle.
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { REGLES_CHEMIN, REGLES_CONTENU, TAILLE_MAX_OCTETS } from './verifier-sensible-regles.mjs';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const INDEXE = process.argv.includes('--indexe');
// Au-delà, un fichier texte n'est pas lu (fichiers minifiés, jeux de mesures) ; il reste soumis à la taille maximale
const LECTURE_MAX_OCTETS = 3 * 1024 * 1024;

// Exceptions permises : chemin (préfixe), règle visée, raison. Jamais pour une donnée réelle.
const EXCEPTIONS = [
  { chemin: 'docs/modeles/', regle: 'tableur', raison: "modèles d'import remplis de personnes fictives (.gitignore les garde seuls)" },
  { chemin: 'mobile/assets/pdfjs/', regle: '*', raison: 'lecteur PDF minifié livré tel quel (bibliothèque tierce)' },
  { chemin: 'docs/presentation/video/public/audio/', regle: 'taille', raison: 'bande son de la vidéo de présentation (VIT-08), voix de synthèse' },
  { chemin: 'scripts/verifier-sensible', regle: '*', raison: 'les règles elles-mêmes contiennent les motifs cherchés' },
  { chemin: 'scripts/tests/verifier-sensible', regle: '*', raison: 'tests des règles, avec des valeurs fabriquées' },
  { chemin: 'docs/etude-marche/research_notes/Failles des ERP scolaires/madata.md', regle: 'adresse-ip', raison: "numéro de version d'application à quatre nombres, pas une adresse" },
  { chemin: 'reports/OpenEduCat face à Planner.md', regle: 'adresse-ip', raison: 'version de manifeste Odoo à quatre nombres, pas une adresse' },
  { chemin: 'research_notes/OpenEduCat face à Planner/produit_editions_architecture.md', regle: 'adresse-ip', raison: 'version de manifeste Odoo à quatre nombres, pas une adresse' },
];

const git = (...args) => execFileSync('git', args, { cwd: RACINE, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
const liste = (sortie) => sortie.split('\0').filter(Boolean);

const fichiers = INDEXE
  ? liste(git('diff', '--cached', '--name-only', '--diff-filter=ACMR', '-z'))
  : liste(git('ls-files', '-z'));

const permis = (chemin, regle) => EXCEPTIONS.some((e) => chemin.startsWith(e.chemin) && (e.regle === '*' || e.regle === regle));

/** Contenu tel qu'il partira : l'index pour un commit, le disque sinon. Null pour un fichier absent ou trop gros. */
const lire = (chemin) => {
  try {
    if (INDEXE) {
      const taille = Number(git('cat-file', '-s', `:${chemin}`).trim());
      return { taille, octets: taille > LECTURE_MAX_OCTETS ? null : execFileSync('git', ['show', `:${chemin}`], { cwd: RACINE, maxBuffer: 64 * 1024 * 1024 }) };
    }
    const complet = path.join(RACINE, chemin);
    const { size } = fs.statSync(complet);
    return { taille: size, octets: size > LECTURE_MAX_OCTETS ? null : fs.readFileSync(complet) };
  } catch {
    return null;
  }
};

// Un octet nul dans les 8 premiers Kio : binaire (image, police, archive), pas lu comme texte
const estBinaire = (octets) => octets.subarray(0, 8192).includes(0);

const constats = [];
for (const chemin of fichiers) {
  for (const regle of REGLES_CHEMIN) {
    if (regle.motif.test(chemin) && !permis(chemin, regle.nom)) constats.push({ chemin, numero: 0, regle: regle.nom, detail: regle.raison });
  }
  const contenu = lire(chemin);
  if (!contenu) continue;
  if (contenu.taille > TAILLE_MAX_OCTETS && !permis(chemin, 'taille')) {
    constats.push({ chemin, numero: 0, regle: 'taille', detail: `${Math.round(contenu.taille / 1024 / 1024)} Mio : un gros fichier se range hors du dépôt` });
  }
  if (!contenu.octets || estBinaire(contenu.octets)) continue;
  const lignes = contenu.octets.toString('utf8').split(/\r?\n/);
  lignes.forEach((ligne, i) => {
    for (const regle of REGLES_CONTENU) {
      if (permis(chemin, regle.nom)) continue;
      const trouve = regle.trouver(ligne);
      if (trouve) constats.push({ chemin, numero: i + 1, regle: regle.nom, detail: `${regle.raison} (${trouve})` });
    }
  });
}

if (constats.length) {
  console.error(`Fichier sensible ou secret dans ${INDEXE ? 'le prochain commit' : 'le dépôt'} (${constats.length}) : retirer, ou ranger hors du dépôt (prive\\, Documents).`);
  for (const c of constats) console.error(`  ${c.chemin}${c.numero ? `:${c.numero}` : ''} [${c.regle}] ${c.detail}`);
  console.error('Le dépôt est public : une donnée poussée reste dans l\'historique, même effacée ensuite.');
  process.exit(1);
}
console.log(`Aucun secret ni donnée réelle (${fichiers.length} fichier${fichiers.length > 1 ? 's' : ''} ${INDEXE ? 'du prochain commit' : 'suivis'} ; ${EXCEPTIONS.length} exceptions justifiées).`);
