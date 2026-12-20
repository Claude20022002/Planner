// Rôle : le « Cours d'une classe » reste au style UIX-10h (avenant 2, § 15.1) : plus de l'ancien style, ni de Pressable à la main.
import fs from 'fs';
import path from 'path';

const SRC = path.join(__dirname, '..', 'src');
const lire = (...m) => fs.readFileSync(path.join(SRC, ...m), 'utf8');
const FICHIERS = [
  ['app', 'cours', '[classe].jsx'],
  ['cours', 'SondagesOuverts.jsx'],
];

test.each(FICHIERS)('%s/%s/%s : ni capitales forcées, ni espacement de lettres, ni feuille de style maison', (...chemin) => {
  const source = lire(...chemin);
  expect(source).not.toMatch(/textTransform|uppercase|letterSpacing|creerStyles|espace\(/);
});

test.each(FICHIERS)('%s/%s/%s : ni gauche ni droite écrites en dur (RI-41), ni couleur en dur', (...chemin) => {
  const source = lire(...chemin);
  expect(source).not.toMatch(/borderLeft|borderRight|(margin|padding)(Left|Right)|\bleft:|\bright:/);
  expect(source).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(/i);
});

test.each(FICHIERS)('%s/%s/%s : icônes Lucide, appuis par ui/Appui', (...chemin) => {
  const source = lire(...chemin);
  expect(source).not.toMatch(/MaterialCommunityIcons|Pressable/);
  expect(source).toMatch(/lucide-react-native\/icons\//);
});

test('le retour du cours est le bouton d\'en-tête commun, passé en « retour »', () => {
  const source = lire('app', 'cours', '[classe].jsx');
  expect(source).toMatch(/<BoutonEntete icone=\{ArrowLeft\}/);
  expect(source).toMatch(/retour=\{retour\}/);
});

test('la carte du sondage est une carte bg-cellule, sa pastille prend son fond dans le thème', () => {
  const source = lire('cours', 'SondagesOuverts.jsx');
  expect(source).toMatch(/rounded-carte bg-cellule/);
  expect(source).toMatch(/rounded-pilule bg-fond/);
  // pas de fond calculé à la main (couleur et opacité) : précision du coordinateur, #459
  expect(source).not.toMatch(/backgroundColor/);
});
