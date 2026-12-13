// Rôle : un seul élément principal par écran (avenant 5, § 3.3) : la séance en vedette à la couleur de l'école, la même place quand rien n'est prévu, le reste en retrait, l'identité en tête du Compte.
import fs from 'fs';
import path from 'path';
import { doublerEcrans, texteEcrit } from '../aides-test/ecrans';

const { monter } = doublerEcrans(jest);
const src = path.join(__dirname, '..', 'src');
const lire = (...p) => fs.readFileSync(path.join(src, ...p), 'utf8');

test('la vedette prend la couleur de l\'école, et tout son texte la couleur écrite dessus', () => {
  const carte = lire('board', 'Spotlight.jsx');
  expect(carte).toMatch(/rounded-carte bg-accent/);
  expect(carte).not.toMatch(/bg-cellule|text-lettre/);
  // L'heure en grand, comme la salle
  expect(carte).toMatch(/font-gras text-2xl text-sur-accent" style=\{\{ fontVariant: \['tabular-nums'\] \}\}/);
});

test('sans séance, la même carte garde la tête d\'Aujourd\'hui, lue d\'un seul tenant', async () => {
  const rendu = await monter(require('../src/board/SpotlightVide').default);
  const carte = rendu.root.findAll((n) => n.type === 'View' && n.props.accessible)[0];
  expect(carte.props.className).toMatch(/bg-accent/);
  expect(carte.props.accessibilityLabel).toMatch(/^Aucune séance à venir\. /);
  expect(lire('app', '(onglets)', 'index.jsx')).toMatch(/<SpotlightVide \/>/);
});

test('les titres de section de l\'accueil sont en retrait : graisse moyenne, jamais sous la taille minimale', () => {
  const sources = [lire('app', '(onglets)', 'index.jsx'), lire('accueil', 'BlocAVenir.jsx'), lire('accueil', 'BlocChangements.jsx')];
  for (const source of sources) {
    const titres = source.match(/<Text className="[^"]*" accessibilityRole="header"/g) ?? [];
    expect(titres.length).toBeGreaterThan(0);
    for (const titre of titres) {
      expect(titre).toMatch(/font-moyen text-sm/);
      expect(titre).not.toMatch(/text-xs/);
    }
  }
});

test('les séances groupées de l\'accueil ont une teinte plus légère que celles du Planning', () => {
  const carte = lire('semaine', 'CarteSeance.jsx');
  expect(carte).toMatch(/if \(groupee\) return sombre \? '1A' : '0C';/);
  expect(carte).toMatch(/return sombre \? '33' : '18';/);
});

test('le Compte met en tête la photo, le nom, puis la filière et le niveau', () => {
  const photo = lire('compte', 'PhotoProfil.jsx');
  expect(photo).toMatch(/\[utilisateur\?\.filiere, utilisateur\?\.niveau\]\.filter\(Boolean\)\.join\(', '\)/);
  expect(photo.indexOf('{nom}')).toBeLessThan(photo.indexOf('{parcours}'));
  expect(photo.indexOf('{parcours}')).toBeLessThan(photo.indexOf('{identifiant}'));
});

test('texte de la carte vide en anglais aussi', async () => {
  const i18n = require('../src/i18n').default;
  i18n.changeLanguage('en');
  const rendu = await monter(require('../src/board/SpotlightVide').default);
  expect(texteEcrit(rendu)).not.toMatch(/Aucune/);
  i18n.changeLanguage('fr');
});
