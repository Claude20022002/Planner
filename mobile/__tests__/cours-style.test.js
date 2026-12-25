// Rôle : « Mes cours et supports » reste au style UIX-10h (conception, § 4.3) : ni ancien style, ni gauche ni droite, ni couleur en dur, ni Pressable à la main, ni Animated.View à style mêlé.
import fs from 'fs';
import path from 'path';

const SRC = path.join(__dirname, '..', 'src');
const jsx = (dossier) => fs.readdirSync(path.join(SRC, dossier)).filter((f) => f.endsWith('.jsx')).map((f) => path.join(dossier, f));
const FICHIERS = [...jsx(path.join('app', 'cours')), ...jsx('cours')];
const lire = (f) => fs.readFileSync(path.join(SRC, f), 'utf8');

test('les écrans du lot sont là', () => {
  expect(FICHIERS.map((f) => path.basename(f))).toEqual(expect.arrayContaining(['index.jsx', '[classe].jsx', 'CarteCours.jsx', 'Parties.jsx', 'PartieFlux.jsx', 'PartieSupports.jsx', 'PartieQuestions.jsx', 'EnteteCours.jsx', 'PartieAPropos.jsx', 'CarteEnseignant.jsx']));
});

test.each(FICHIERS)('%s : ni capitales forcées, ni espacement de lettres, ni feuille de style maison', (f) => {
  expect(lire(f)).not.toMatch(/textTransform|uppercase|letterSpacing|creerStyles|StyleSheet\.create/);
});

test.each(FICHIERS)('%s : ni gauche ni droite (RI-41), ni couleur en dur', (f) => {
  const source = lire(f);
  expect(source).not.toMatch(/borderLeft|borderRight|(margin|padding)(Left|Right)|\bleft:|\bright:|\b[mp][lr]-\d|textAlign: 'left'/);
  expect(source).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(/i);
});

test.each(FICHIERS)('%s : appuis par ui/Appui, icônes Lucide importées une à une', (f) => {
  const source = lire(f);
  expect(source).not.toMatch(/Pressable|TouchableOpacity|MaterialCommunityIcons/);
  expect(source).not.toMatch(/from 'lucide-react-native'/);
});

test.each(FICHIERS)('%s : aucun Animated.View qui mêle style fixe et style animé', (f) => {
  expect(lire(f)).not.toMatch(/<Animated\.View[^>]*style=\{\[/);
});

test.each(FICHIERS)('%s : aucun texte français en dur dans le rendu (textes dans cours/textes.js)', (f) => {
  const source = lire(f).replace(/\/\/.*$|\/\*[\s\S]*?\*\//gm, '');
  expect(source).not.toMatch(/>\s*[A-ZÀ-Ý][a-zà-ÿ]+ [a-zà-ÿ]+[^<{]*</);
});
