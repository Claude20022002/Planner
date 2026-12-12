// Rôle : les textes affichés n'emploient ni tiret cadratin ni demi-cadratin, ni « Impossible », ni « serveur », ni « courriel » ; une erreur est une phrase entière (avenant 4, M10 ; audit MOB-15, § 11.1).
import fs from 'fs';
import path from 'path';

const SRC = path.join(__dirname, '..', 'src');

const marcher = (dossier, fichiers = []) => {
  for (const nom of fs.readdirSync(dossier)) {
    const chemin = path.join(dossier, nom);
    if (fs.statSync(chemin).isDirectory()) marcher(chemin, fichiers);
    else if (/^(i18n|textes\w*)\.js$/.test(nom) || chemin.endsWith(path.join('documents', 'demandes.js'))) fichiers.push(chemin);
  }
  return fichiers;
};

// Une chaîne tient sur une ligne : l'apostrophe d'un commentaire n'en ouvre pas une sur la ligne suivante
const chaines = (texte) => [...texte.matchAll(/'((?:\\'|[^'\n])*)'|"((?:\\"|[^"\n])*)"/g)].map((m) => m[1] ?? m[2]);

// Mots refusés dans ce que lit l'étudiant, et ce qu'il faut écrire à la place
const REFUSES = [
  [/[—–]/, 'tiret'],
  [/\bimpossible\b/i, 'formule (dire ce qui n’a pas pu se faire, et quoi faire)'],
  [/\bserveurs?\b|\bservers?\b/i, 'mot technique (dire « Hors connexion » ou « ne répond pas »)'],
  [/\bcourriels?\b/i, 'mot (dire « e-mail »)'],
  [/\p{L}·\p{L}|\(e\)/u, 'point médian (tourner la phrase autrement)'],
];
const refus = (chaine) => REFUSES.filter(([motif]) => motif.test(chaine)).map(([, nom]) => nom);

test('ni tiret cadratin, ni « Impossible », ni « serveur », ni « courriel », ni point médian dans les textes', () => {
  const fautes = [];
  for (const fichier of marcher(SRC)) {
    const relatif = path.relative(SRC, fichier);
    for (const chaine of chaines(fs.readFileSync(fichier, 'utf8'))) {
      for (const nom of refus(chaine)) fautes.push(`${relatif} : ${nom} « ${chaine} »`);
    }
  }
  expect(fautes).toEqual([]);
});

test('une phrase d’erreur ou hors connexion finit par un point', () => {
  const fautes = [];
  for (const fichier of marcher(SRC)) {
    for (const [, cle, texte] of fs.readFileSync(fichier, 'utf8').matchAll(/^\s*(\w*(?:[eE]rreur|[eE]chec|[hH]orsLigne|[iI]ntrouvable))(?:SansHeure)?: '(.+)',\r?$/gm)) {
      if (!/[.?…]$/.test(texte)) fautes.push(`${path.relative(SRC, fichier)} : ${cle} « ${texte} »`);
    }
  }
  expect(fautes).toEqual([]);
});

test('une faute qui revient est refusée', () => {
  for (const faute of ['Reportée — date à venir', 'Impossible pour le moment', 'Pas de connexion au serveur', 'Écrire par courriel', 'prêt·e']) {
    expect(refus(faute)).toHaveLength(1);
  }
  expect(refus('Hors connexion : liste mise à jour à {{heure}}.')).toEqual([]);
});
