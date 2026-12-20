#!/usr/bin/env node
/**
 * Vérification « Planner pour toute école » (plan multi-établissements, D-11 et D-21, lot ME-1) :
 * le nom de l'école pilote n'est écrit en dur dans aucun écran, texte, courriel ou document. Tout
 * passe par l'identité de l'école (backend/services/etablissement/identite.js, {{ecole}} et
 * {{produit}} dans les textes traduits).
 *
 * Cherche « HESTIM » (en capitales), le domaine « hestim.ma », « Stendhal » et « Gandhi » dans le code du serveur, du site,
 * de l'application, du dossier partagé et du site vitrine (textes, pages, logos), hors commentaires
 * et hors tests. Les identifiants
 * techniques en minuscules (colonne annees_a_hestim…) sont figés et ne
 * s'affichent pas : ils ne sont pas cherchés, sauf le contrôle ciblé des identifiants Expo / npm
 * de l'application (plus de hestim-planner, schéma hestim, com.hestim.planner). Les exceptions
 * sont listées ci-dessous, avec leur raison ; toute autre occurrence fait échouer la vérification
 * (CI : job du site).
 * backend/.env.example est lu aussi, commentaires « # » compris : chaque école copie ce fichier tel quel.
 * DEPLOIEMENT.md est lu en entier : une ligne qui commence par « * » ne doit pas passer pour un commentaire.
 *
 * Lancement : node scripts/verifier-neutre.mjs
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DOSSIERS = ['backend', 'frontend/src', 'mobile/src', 'shared'];
// Page d'entrée du site : titre et description avant le chargement de l'identité
const PAGES = ['frontend/index.html', 'mobile/app.json'];
// Exemple copié tel quel (Q-37) : les lignes « # » sont cherchées, contrairement au code
const EXEMPLE_ENV = 'backend/.env.example';
// Guide qu'une autre école suit : lu en entier, sans le filtre des commentaires du code
const GUIDE = 'DEPLOIEMENT.md';
const IGNORES = new Set(['node_modules', 'tests', '__tests__', 'dist', 'coverage', 'uploads']);
const EXTENSIONS = new Set(['.js', '.jsx', '.mjs', '.cjs']);
// Site vitrine (VIT-01) : ses textes sont dans des .json, ses pages en .astro, ses logos en .svg
const DOSSIERS_VITRINE = ['vitrine/src', 'vitrine/public'];
const EXTENSIONS_VITRINE = new Set([...EXTENSIONS, '.astro', '.json', '.svg', '.css', '.html']);
const MOTIF = /HESTIM|hestim\.ma|Stendhal|Gandhi/;

// Exceptions permises : chemin (préfixe) et raison
const EXCEPTIONS = [
  { chemin: 'backend/migrations/', raison: "migrations figées : elles donnent ses données (campus, identité) à la base de l'école pilote, jamais à une base neuve" },
  { chemin: 'backend/seed.js', raison: "données de démonstration de l'école pilote" },
  { chemin: 'backend/demo/ecolePilote.js', raison: "campus et identité de la démonstration, écrits par seed.js" },
  { chemin: 'backend/utils/campus.js', raison: "campus de l'école pilote, lus par la migration 0003 et par la démonstration" },
  { chemin: 'backend/services/oidc/provider.js', raison: 'nom du client enregistré chez ClassQuiz (connexion unique)' },
  { chemin: 'frontend/src/design-system/photosEcole.js', raison: "photos rangées par école : seule l'école pilote en a" },
  { chemin: 'mobile/src/intro/IntroLogo.jsx', raison: "animation du logo de l'école pilote, jouée pour elle seule" },
];

// Ligne de commentaire (//, /*, *, {/* en JSX) : la documentation peut nommer l'école pilote
const estCommentaire = (ligne) => /^\s*(\/\/|\/\*|\*|\{\/\*)/.test(ligne);

const fichiers = (dossier, extensions = EXTENSIONS) =>
  fs.readdirSync(dossier, { withFileTypes: true }).flatMap((entree) => {
    if (IGNORES.has(entree.name)) return [];
    const chemin = path.join(dossier, entree.name);
    if (entree.isDirectory()) return fichiers(chemin, extensions);
    return extensions.has(path.extname(entree.name)) ? [chemin] : [];
  });

const relatif = (chemin) => path.relative(RACINE, chemin).split(path.sep).join('/');
const permis = (chemin) => EXCEPTIONS.some((e) => chemin.startsWith(e.chemin));

const lignesMotif = (chemin, chercherCommentaires) =>
  fs
    .readFileSync(path.join(RACINE, chemin), 'utf8')
    .split(/\r?\n/)
    .map((ligne, i) => ({ chemin, numero: i + 1, ligne }))
    .filter(({ ligne }) => MOTIF.test(ligne) && (chercherCommentaires || !estCommentaire(ligne)));

const vitrine = DOSSIERS_VITRINE.filter((d) => fs.existsSync(path.join(RACINE, d))).flatMap((d) => fichiers(path.join(RACINE, d), EXTENSIONS_VITRINE));
const trouves = [...DOSSIERS.flatMap((dossier) => fichiers(path.join(RACINE, dossier))), ...vitrine].map(relatif).concat(PAGES)
  .filter((chemin) => !permis(chemin))
  .flatMap((chemin) => lignesMotif(chemin, false))
  .concat(lignesMotif(EXEMPLE_ENV, true), lignesMotif(GUIDE, true));

if (trouves.length) {
  console.error(`Nom de l'école pilote écrit en dur (${trouves.length}) : passer par l'identité de l'école ({{ecole}}, {{produit}}, identiteEcole()).`);
  for (const { chemin, numero, ligne } of trouves) console.error(`  ${chemin}:${numero}  ${ligne.trim().slice(0, 140)}`);
  process.exit(1);
}

// Identifiants de distribution de l'application (2 déc. 2026) : neutres (iplanner / fr.iplanner.app).
const IDENTIFIANTS_MOBILES_INTERDITS = [
  { chemin: 'mobile/app.json', champ: 'slug', interdit: 'hestim-planner' },
  { chemin: 'mobile/app.json', champ: 'scheme', interdit: 'hestim' },
  { chemin: 'mobile/app.json', champ: 'android.package', interdit: 'com.hestim.planner' },
  { chemin: 'mobile/app.json', champ: 'ios.bundleIdentifier', interdit: 'com.hestim.planner' },
  { chemin: 'mobile/package.json', champ: 'name', interdit: 'hestim-planner-mobile' },
];
const valeurChamp = (objet, champ) => champ.split('.').reduce((acc, cle) => acc?.[cle], objet);
for (const { chemin, champ, interdit } of IDENTIFIANTS_MOBILES_INTERDITS) {
  const fichier = path.join(RACINE, chemin);
  if (!fs.existsSync(fichier)) continue;
  const brut = JSON.parse(fs.readFileSync(fichier, 'utf8'));
  const racineJson = chemin.endsWith('app.json') ? brut.expo : brut;
  const valeur = valeurChamp(racineJson, champ);
  if (valeur === interdit) {
    console.error(`Identifiant mobile d'école pilote dans ${chemin} (${champ}=${interdit}) : utiliser iplanner / fr.iplanner.app.`);
    process.exit(1);
  }
}
// Documents bureautiques (27 nov. 2026) : un PDF ou un document Office peut porter des noms réels que la
// recherche ci-dessus ne lit pas (les emplois du temps d'origine portaient ceux des enseignants). Tout
// document suivi par git est refusé, sauf ceux de cette liste, chacun avec sa raison.
const EXTENSIONS_DOCUMENTS = /\.(pdf|docx?|xlsx?|pptx?|odt|ods|odp)$/i;
const DOCUMENTS_PERMIS = [
  { chemin: 'docs/modeles/', raison: "modèles d'import, avec des personnes fictives seulement" },
  { chemin: 'docs/ecole/', raison: 'cahier des charges du projet PACTE : relecture demandée au chef le 27 nov. 2026' },
  { chemin: 'docs/presentation/', raison: 'présentations du projet : relecture demandée au chef le 27 nov. 2026' },
  { chemin: 'frontend/scripts/demo-evenements/', raison: 'programme fictif de la démo des supports d’événement (plan visé par le chef le 13 déc. 2026)' },
];
const documents = execFileSync('git', ['ls-files', '-z'], { cwd: RACINE, encoding: 'utf8' })
  .split('\0')
  .filter((chemin) => EXTENSIONS_DOCUMENTS.test(chemin) && !DOCUMENTS_PERMIS.some((d) => chemin.startsWith(d.chemin)));
if (documents.length) {
  console.error(`Document bureautique dans le dépôt public (${documents.length}) : le garder hors du dépôt, ou l'ajouter à DOCUMENTS_PERMIS avec sa raison.`);
  for (const chemin of documents) console.error(`  ${chemin}`);
  process.exit(1);
}
console.log(`Aucun nom d'école écrit en dur (${[...DOSSIERS, ...DOSSIERS_VITRINE, EXEMPLE_ENV, GUIDE].join(', ')} ; ${EXCEPTIONS.length} exceptions justifiées).`);
