// Rôle : la place d'un Appui dans son parent (flex, grow, shrink, basis, self) se pose sur `exterieur`.
// `className` ne décrit que l'intérieur : sinon la zone garde la largeur de son contenu (signet « Garder » hors carte).
import fs from 'fs';
import path from 'path';

const SRC = path.join(__dirname, '..', 'src');
const PLACE = /(?:^|[^A-Za-z0-9_-])(flex-1|grow(?:-[A-Za-z0-9./[\]]+)?|shrink(?:-[A-Za-z0-9./[\]]+)?|basis-[A-Za-z0-9./[\]]+|self-[A-Za-z0-9-]+)/g;

const fichiers = (dossier) =>
  fs.readdirSync(dossier, { withFileTypes: true }).flatMap((entree) => {
    const chemin = path.join(dossier, entree.name);
    if (entree.isDirectory()) return fichiers(chemin);
    return entree.name.endsWith('.jsx') ? [chemin] : [];
  });

const lireBalise = (source, debut) => {
  const pile = [{ mode: 'balise' }];
  let i = debut;
  while (i < source.length && pile.length) {
    const haut = pile[pile.length - 1];
    const c = source[i];
    if (haut.mode === 'chaine') {
      if (c === '\\') { i += 2; continue; }
      if (c === haut.borne) pile.pop();
      i += 1;
      continue;
    }
    if (haut.mode === 'gabarit') {
      if (c === '\\') { i += 2; continue; }
      if (c === '`') { pile.pop(); i += 1; continue; }
      if (c === '$' && source[i + 1] === '{') { pile.push({ mode: 'code', accolade: 1 }); i += 2; continue; }
      i += 1;
      continue;
    }
    if (c === '"' || c === "'") { pile.push({ mode: 'chaine', borne: c }); i += 1; continue; }
    if (c === '`') { pile.push({ mode: 'gabarit' }); i += 1; continue; }
    if (c === '{') {
      if (haut.mode === 'balise') pile.push({ mode: 'code', accolade: 1 });
      else haut.accolade += 1;
      i += 1;
      continue;
    }
    if (c === '}' && haut.mode === 'code') {
      haut.accolade -= 1;
      if (haut.accolade === 0) pile.pop();
      i += 1;
      continue;
    }
    if (c === '>' && haut.mode === 'balise') return source.slice(debut, i + 1);
    i += 1;
  }
  return '';
};

const valeurClassName = (balise) => {
  const marque = balise.search(/\bclassName\s*=/);
  if (marque < 0) return '';
  let i = balise.indexOf('=', marque) + 1;
  while (balise[i] === ' ' || balise[i] === '\n' || balise[i] === '\r') i += 1;
  if (balise[i] === '"' || balise[i] === "'") {
    const fin = balise.indexOf(balise[i], i + 1);
    return balise.slice(i + 1, fin);
  }
  if (balise[i] !== '{') return '';
  const pile = [{ mode: 'code', accolade: 1 }];
  let j = i + 1;
  while (j < balise.length && pile.length) {
    const haut = pile[pile.length - 1];
    const c = balise[j];
    if (haut.mode === 'chaine') {
      if (c === '\\') { j += 2; continue; }
      if (c === haut.borne) pile.pop();
      j += 1;
      continue;
    }
    if (haut.mode === 'gabarit') {
      if (c === '\\') { j += 2; continue; }
      if (c === '`') { pile.pop(); j += 1; continue; }
      if (c === '$' && balise[j + 1] === '{') { pile.push({ mode: 'code', accolade: 1 }); j += 2; continue; }
      j += 1;
      continue;
    }
    if (c === '"' || c === "'") { pile.push({ mode: 'chaine', borne: c }); j += 1; continue; }
    if (c === '`') { pile.push({ mode: 'gabarit' }); j += 1; continue; }
    if (c === '{') { haut.accolade += 1; j += 1; continue; }
    if (c === '}') {
      haut.accolade -= 1;
      if (haut.accolade === 0) {
        pile.pop();
        if (!pile.length) return balise.slice(i + 1, j);
      }
      j += 1;
      continue;
    }
    j += 1;
  }
  return '';
};

const places = (fichier) => {
  const source = fs.readFileSync(fichier, 'utf8');
  const trouves = [];
  let i = 0;
  while ((i = source.indexOf('<Appui', i)) !== -1) {
    const suivant = source[i + 6];
    if (suivant && /[A-Za-z0-9_]/.test(suivant)) { i += 6; continue; }
    const balise = lireBalise(source, i);
    const classes = valeurClassName(balise);
    const vues = [...classes.matchAll(PLACE)].map((m) => m[1]);
    if (vues.length) {
      const ligne = source.slice(0, i).split(/\r?\n/).length;
      trouves.push(`${path.relative(SRC, fichier)}:${ligne} ${vues.join(' ')}`);
    }
    i += Math.max(balise.length, 6);
  }
  return trouves;
};

test('aucune classe de place dans className d’un Appui', () => {
  const ecarts = fichiers(SRC).flatMap(places);
  expect(ecarts).toEqual([]);
});
