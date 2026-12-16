// Rôle : parcours d'accès en carte sobre (avenant 2, § 15) : « Changer d'école » sous la carte, et plus de l'ancien style.
import fs from 'fs';
import path from 'path';
import { fr, en } from '../src/textesInstallation';

const SRC = path.join(__dirname, '..', 'src');
const lire = (...m) => fs.readFileSync(path.join(SRC, ...m), 'utf8');
const ECRANS = [
  ['auth', 'Formulaire.jsx'],
  ['app', 'connexion.jsx'],
  ['app', 'installation.jsx'],
  ['app', 'mot-de-passe-oublie.jsx'],
  ['app', 'reinitialiser-mot-de-passe.jsx'],
  ['app', 'changer-mot-de-passe.jsx'],
];

test('la connexion montre le domaine de l\'école et « Changer d\'école », qui ouvre l\'écran de l\'adresse', () => {
  const source = lire('app', 'connexion.jsx');
  expect(source).toMatch(/domaineDe\(origine\(\)\)/);
  expect(source).toMatch(/titre=\{t\('app\.installation\.changerEcole'\)\} onPress=\{\(\) => router\.push\('\/installation'\)\}/);
});

test('« Changer d\'école » existe en français et en anglais, sans point médian', () => {
  expect(fr.installation.changerEcole).toBe('Changer d’école');
  expect(en.installation.changerEcole).toBe('Change school');
  expect(`${fr.installation.changerEcole}${en.installation.changerEcole}`).not.toMatch(/·/);
});

test.each(ECRANS)('%s/%s : ni capitales forcées, ni espacement de lettres, ni feuille de style maison, ni blanc écrit en dur', (...chemin) => {
  const source = lire(...chemin);
  expect(source).not.toMatch(/letterSpacing|textTransform|espace\(|creerStyles|#FFF/i);
});

test('les champs sont groupés dans une carte, l\'œil est dans le champ du mot de passe', () => {
  const source = lire('auth', 'Formulaire.jsx');
  expect(source).toMatch(/rounded-carte bg-cellule/);
  const mdp = source.slice(source.indexOf('export function ChampMotDePasse'), source.indexOf('export function Bouton'));
  expect(mdp).toMatch(/<View className=\{`\$\{CHAMP\} \$\{bordure\(erreur\)\} flex-row items-center`\}>[\s\S]*<TextInput[\s\S]*<Pressable/);
});
