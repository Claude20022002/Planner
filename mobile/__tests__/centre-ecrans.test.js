// Rôle : un seul élément principal par écran (avenant 5, § 3.3) : la séance en vedette sur une carte claire au fond de feuilles (chef, 13 déc.), la même place quand rien n'est prévu, le reste en retrait, l'identité en tête du Compte.
import fs from 'fs';
import path from 'path';
import { doublerEcrans, texteEcrit } from '../aides-test/ecrans';

const { monter } = doublerEcrans(jest);
const src = path.join(__dirname, '..', 'src');
const lire = (...p) => fs.readFileSync(path.join(src, ...p), 'utf8');

test('la vedette est une carte claire au fond de feuilles, l\'heure sur une ligne comme sur le téléphone du chef', () => {
  const carte = lire('board', 'Spotlight.jsx');
  expect(carte).toMatch(/overflow-hidden rounded-carte bg-cellule p-4"\s*>\s*<FeuillesCarte \/>/);
  expect(carte).not.toMatch(/bg-accent|text-sur-accent/);
  expect(carte).toMatch(/<Text className="mt-1 font-demi text-base text-lettre" style=\{\{ fontVariant: \['tabular-nums'\] \}\}>/);
});

test('les feuilles de la carte restent assez pâles pour le texte gris (4,5:1 mesuré) et sont décoratives', async () => {
  const { OPACITE_FEUILLES_CARTE, default: FeuillesCarte } = require('../src/board/FeuillesCarte');
  expect(OPACITE_FEUILLES_CARTE.clair).toBeLessThanOrEqual(0.16);
  expect(OPACITE_FEUILLES_CARTE.sombre).toBeLessThanOrEqual(0.18);
  const rendu = await monter(FeuillesCarte);
  const cadre = rendu.root.findAll((n) => n.type === 'View')[0];
  expect(cadre.props.accessibilityElementsHidden).toBe(true);
  expect(cadre.props.pointerEvents).toBe('none');
});

test('sans séance, la même carte garde la tête d\'Aujourd\'hui, lue d\'un seul tenant', async () => {
  const rendu = await monter(require('../src/board/SpotlightVide').default);
  const carte = rendu.root.findAll((n) => n.type === 'View' && n.props.accessible)[0];
  expect(carte.props.className).toMatch(/bg-cellule/);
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
