// Rôle : un bouton d'action pleine largeur est un rectangle (12 px), pas une capsule.
// Même lecture des balises que appuiPlacement.test.js.
import fs from 'fs';
import path from 'path';

const SRC = path.join(__dirname, '..', 'src');
const JETON = (nom) => new RegExp(`(?:^|[\\s\`'"{])${nom}(?:$|[\\s\`'"}])`);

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

const valeurProp = (balise, nom) => {
  const marque = balise.search(new RegExp(`\\b${nom}\\s*=`));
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

const pleins = (fichier) => {
  const source = fs.readFileSync(fichier, 'utf8');
  const trouves = [];
  let i = 0;
  while ((i = source.indexOf('<Appui', i)) !== -1) {
    const suivant = source[i + 6];
    if (suivant && /[A-Za-z0-9_]/.test(suivant)) { i += 6; continue; }
    const balise = lireBalise(source, i);
    const exterieur = valeurProp(balise, 'exterieur');
    const classes = valeurProp(balise, 'className');
    const pleine = JETON('w-full').test(exterieur) || JETON('self-stretch').test(exterieur);
    if (pleine && JETON('rounded-pilule').test(classes)) {
      const ligne = source.slice(0, i).split(/\r?\n/).length;
      trouves.push(`${path.relative(SRC, fichier)}:${ligne}`);
    }
    i += Math.max(balise.length, 6);
  }
  return trouves;
};

test('Appui pose des coins continus sur la vue intérieure', () => {
  const source = fs.readFileSync(path.join(SRC, 'ui', 'Appui.jsx'), 'utf8');
  expect(source).toMatch(/borderCurve:\s*'continuous'/);
});

test('PiedAction est un rectangle de 12 px, pas une capsule', () => {
  const source = fs.readFileSync(path.join(SRC, 'ui', 'PiedAction.jsx'), 'utf8');
  expect(source).toMatch(/rounded-petit/);
  expect(source).not.toMatch(/rounded-pilule/);
});

test('un Appui à largeur pleine (w-full ou self-stretch sur exterieur) ne porte pas rounded-pilule', () => {
  expect(fichiers(SRC).flatMap(pleins)).toEqual([]);
});
