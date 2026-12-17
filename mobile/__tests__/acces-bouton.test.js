// Rôle : régression du 9 déc. : le bouton des écrans d'accès (« Se connecter », « Continuer ») était invisible, son style-fonction de Pressable étant ignoré (NativeWind).
import fs from 'fs';
import path from 'path';

const SRC = path.join(__dirname, '..', 'src');
const lire = (...m) => fs.readFileSync(path.join(SRC, ...m), 'utf8');
const fichiers = (dossier) =>
  fs.readdirSync(dossier, { withFileTypes: true }).flatMap((e) => {
    const chemin = path.join(dossier, e.name);
    if (e.isDirectory()) return fichiers(chemin);
    return /\.(jsx?|tsx?)$/.test(e.name) ? [chemin] : [];
  });

test('le bouton des écrans d\'accès a un style fixe, posé par Appui', () => {
  const source = lire('auth', 'Formulaire.jsx');
  const bouton = source.slice(source.indexOf('export function Bouton'), source.indexOf('export function Lien'));
  expect(bouton).toMatch(/<Appui\b/);
  expect(bouton).not.toMatch(/style=\{\s*\(\s*\{\s*pressed/);
});

test('l\'œil du mot de passe est une icône, plus un caractère « ○ »', () => {
  const source = lire('auth', 'Formulaire.jsx');
  expect(source).toMatch(/lucide-react-native\/icons\/eye/);
  expect(source).not.toMatch(/[○◉]/);
});

test('aucun Pressable de l\'application n\'a de style-fonction (ignoré sur téléphone)', () => {
  const fautifs = fichiers(SRC).filter((f) => /style=\{\s*\(\s*\{\s*pressed/.test(fs.readFileSync(f, 'utf8')));
  expect(fautifs.map((f) => path.relative(SRC, f))).toEqual([]);
});
