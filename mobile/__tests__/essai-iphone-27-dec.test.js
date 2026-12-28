// Rôle : régressions de l'essai sur iPhone du 27 décembre : texte centré dans les champs d'une ligne, squelette qui se lit comme un chargement.
import fs from 'fs';
import path from 'path';
import React from 'react';
import { ScrollView, StyleSheet, TextInput } from 'react-native';
import { act, create } from 'react-test-renderer';

jest.mock('@react-native-async-storage/async-storage', () => jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'));
let mockReduire = false;
jest.mock('react-native-reanimated', () => ({
  __esModule: true,
  default: { View: jest.requireActual('react-native').View },
  useReducedMotion: () => mockReduire,
}));

// Icônes en ESM, que Jest ne charge pas ; le champ sans erreur n'en montre aucune
jest.mock('../src/ui/ErreurAction', () => () => null);

const ChampTexte = require('../src/formulaire/ChampTexte').default;
const { SqueletteListe } = require('../src/ui/Squelette');
const { DUREE_REFLET_MS } = require('../src/ui/mouvement');
const { TAILLES_TEXTE } = require('../echelle');

const SRC = path.join(__dirname, '..', 'src');
const monter = (element) => {
  let rendu;
  act(() => { rendu = create(element); });
  return rendu;
};

describe('champs d’une ligne', () => {
  test('la taille de la charte, sans interligne : sur iPhone, il pousse le texte vers le bas', () => {
    const style = StyleSheet.flatten(monter(<ChampTexte libelle="Titre" />).root.findByType(TextInput).props.style);
    expect(style.fontSize).toBe(TAILLES_TEXTE.base.px);
    expect(style.lineHeight).toBeUndefined();
  });

  // Les classes de taille de Tailwind posent toutes un interligne
  test('aucun TextInput ne reprend une classe de taille, sauf en plusieurs lignes', () => {
    const fautifs = fs.readdirSync(SRC, { recursive: true }).map(String).filter((f) => f.endsWith('.jsx')).flatMap((f) => {
      const texte = fs.readFileSync(path.join(SRC, f), 'utf8');
      return [...texte.matchAll(/<TextInput[\s\S]*?\/>/g)]
        .filter(([champ]) => !/multiline/.test(champ) && /\btext-(xs|sm|base|lg|2xl|3xl|5xl)\b/.test(champ))
        .map(() => f);
    });
    expect(fautifs).toEqual([]);
  });
});

// Mon service : la carte « Ma charge » passait sur les onglets, et un vide coupait le texte de Disponibilités
describe('rangée horizontale au-dessus d’une liste', () => {
  test('les onglets gardent leur hauteur, ni écrasés ni étirés', () => {
    const Parties = require('../src/cours/Parties').default;
    const rangee = monter(<Parties parties={[{ cle: 'a', libelle: 'A' }]} active="a" onChoisir={() => {}} libelle="Parties" />).root.findByType(ScrollView);
    expect(StyleSheet.flatten(rangee.props.style)).toMatchObject({ flexGrow: 0, flexShrink: 0 });
  });

  test.each([['bibliotheque', 'PucesFiltres.jsx'], ['app', 'terminal.jsx']])('%s/%s aussi', (...morceaux) => {
    expect(fs.readFileSync(path.join(SRC, ...morceaux), 'utf8')).toMatch(/<ScrollView horizontal[^>]*\bgrow-0 shrink-0\b/);
  });
});

describe('squelette', () => {
  const reflets = () => monter(<SqueletteListe nombre={2} libelle="Chargement…" />).root.findAll((n) => n.props.testID === 'reflet' && typeof n.type !== 'string');

  test('un reflet le traverse en boucle', () => {
    mockReduire = false;
    const trouves = reflets();
    expect(trouves.length).toBeGreaterThan(0);
    const style = StyleSheet.flatten(trouves[0].props.style);
    expect(style).toMatchObject({ animationDuration: DUREE_REFLET_MS, animationIterationCount: 'infinite' });
    expect(style.experimental_backgroundImage).toMatch(/^linear-gradient\(90deg, #[0-9A-Fa-f]{6}00 0%, #[0-9A-Fa-f]{8} 50%, #[0-9A-Fa-f]{6}00 100%\)$/);
  });

  test('immobile quand le téléphone demande moins de mouvement (RI-22)', () => {
    mockReduire = true;
    expect(reflets()).toHaveLength(0);
  });
});
