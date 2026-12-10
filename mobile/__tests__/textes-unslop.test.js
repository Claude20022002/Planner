// Rôle : les textes affichés n'emploient ni tiret cadratin ni demi-cadratin, ni la formule « Impossible de » (avenant 4, M10).
import fs from 'fs';
import path from 'path';

const SRC = path.join(__dirname, '..', 'src');

const marcher = (dossier, fichiers = []) => {
  for (const nom of fs.readdirSync(dossier)) {
    const chemin = path.join(dossier, nom);
    if (fs.statSync(chemin).isDirectory()) marcher(chemin, fichiers);
    else if (nom === 'i18n.js' || nom === 'textesInstallation.js' || nom === 'textes.js') fichiers.push(chemin);
  }
  return fichiers;
};

const chaines = (texte) => [...texte.matchAll(/'((?:\\'|[^'])*)'|"((?:\\"|[^"])*)"/g)].map((m) => m[1] ?? m[2]);

test('aucun tiret cadratin, demi-cadratin, ni « Impossible de » dans les textes', () => {
  const fautes = [];
  for (const fichier of marcher(SRC)) {
    const relatif = path.relative(SRC, fichier);
    for (const chaine of chaines(fs.readFileSync(fichier, 'utf8'))) {
      if (/[—–]/.test(chaine)) fautes.push(`${relatif} : tiret « ${chaine} »`);
      if (/Impossible de/.test(chaine)) fautes.push(`${relatif} : formule « ${chaine} »`);
    }
  }
  expect(fautes).toEqual([]);
});

test('un tiret cadratin qui revient est refusé', () => {
  expect(/[—–]/.test('Reportée — date à venir')).toBe(true);
  expect(/Impossible de/.test('Impossible de charger.')).toBe(true);
});
