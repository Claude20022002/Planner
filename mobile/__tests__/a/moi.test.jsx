/**
 * Moi de la version A (plan mob-version-a.md, § 4.2 et § 4.4) : initiales (A24, A25), carte à grand
 * chiffre (un tiret tant que le nombre n'est pas connu, jamais un zéro trompeur, RI-27), choix en
 * pilules lu comme un groupe radio, avec l'option choisie marquée autrement que par la couleur (RI-20).
 */
jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
jest.mock('react-native-reanimated', () => {
  const { View, Text } = require('react-native');
  return {
    __esModule: true,
    default: { View, Text, createAnimatedComponent: (composant) => composant },
    Easing: { bezier: () => (t) => t },
    useReducedMotion: () => false,
    useSharedValue: (valeur) => ({ value: valeur }),
    useAnimatedStyle: (calcul) => calcul(),
    withTiming: (valeur) => valeur,
  };
});

import React from 'react';
import { Text } from 'react-native';
import { act, create } from 'react-test-renderer';
import '../../src/a/textes';
import CarteChiffre from '../../src/a/CarteChiffre';
import Choix from '../../src/a/Choix';
import { initiales } from '../../src/a/Initiales';
import { ThemeProvider } from '../../src/theme';

global.IS_REACT_ACT_ENVIRONMENT = true;

const rendre = (element) => {
  let racine;
  act(() => {
    racine = create(<ThemeProvider preferenceInitiale={{ mode: 'clair' }}>{element}</ThemeProvider>);
  });
  return racine;
};
const textes = (racine) => racine.root.findAllByType(Text).map((n) => [].concat(n.props.children).join(''));

test('initiales : deux au plus, sans les petits mots, en capitales', () => {
  expect(initiales('Anglais général')).toBe('AG');
  expect(initiales('Algèbre 1')).toBe('A1');
  expect(initiales("Histoire de l'art")).toBe('HA');
  expect(initiales('Mathématiques pour l’Intelligence Artificielle')).toBe('MI');
  expect(initiales('English For Specific Purposes')).toBe('ES');
  expect(initiales('élise', 'Martin-Dupont')).toBe('ÉM');
  expect(initiales('Mathématiques')).toBe('M');
  expect(initiales(undefined, null)).toBe('');
});

test('carte à grand chiffre : le nombre, ou un tiret tant qu’il n’est pas connu', () => {
  const connue = rendre(<CarteChiffre valeur={3} libelle="Nouveautés" lecture="3 nouveautés non lues" onPress={() => {}} />);
  expect(textes(connue)).toEqual(expect.arrayContaining(['3', 'Nouveautés']));
  expect(connue.root.findAll((n) => n.props.accessibilityLabel === '3 nouveautés non lues').length).toBeGreaterThan(0);

  const inconnue = rendre(<CarteChiffre valeur={null} libelle="Documents" lecture="0 document" onPress={() => {}} />);
  expect(textes(inconnue)).toContain('–');
  expect(textes(inconnue)).not.toContain('0');
});

test('choix en pilules : un groupe radio, l’option choisie cochée', () => {
  const choisir = jest.fn();
  const racine = rendre(
    <Choix
      libelle="Apparence"
      valeur="clair"
      onChoisir={choisir}
      options={[
        { valeur: 'clair', libelle: 'Clair' },
        { valeur: 'sombre', libelle: 'Sombre' },
      ]}
    />
  );
  const radios = racine.root.findAll((n) => n.props.accessibilityRole === 'radio' && typeof n.props.onPress === 'function');
  const etats = Object.fromEntries(radios.map((r) => [r.props.accessibilityLabel, r.props.accessibilityState?.checked]));
  expect(etats).toEqual({ Clair: true, Sombre: false });
  act(() => radios.find((r) => r.props.accessibilityLabel === 'Sombre').props.onPress());
  expect(choisir).toHaveBeenCalledWith('sombre');
});
