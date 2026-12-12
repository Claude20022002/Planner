/**
 * Champ de recherche de la version A (A26 du plan mob-version-a.md, § 4.4) : libellé lu par le
 * lecteur d'écran, croix d'effacement seulement quand il y a du texte, et qui vide le champ.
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
import { TextInput } from 'react-native';
import { act, create } from 'react-test-renderer';
import '../../src/a/textes';
import Recherche from '../../src/a/Recherche';
import { ThemeProvider } from '../../src/theme';

global.IS_REACT_ACT_ENVIRONMENT = true;

const rendre = (element) => {
  let racine;
  act(() => {
    racine = create(<ThemeProvider preferenceInitiale={{ mode: 'clair' }}>{element}</ThemeProvider>);
  });
  return racine;
};
const croix = (racine) => racine.root.findAll((n) => n.props.accessibilityLabel === 'Effacer la recherche' && n.props.onPress);

test('le champ porte son libellé ; pas de croix tant qu’il est vide', () => {
  const racine = rendre(<Recherche valeur="" onChange={() => {}} libelle="Rechercher un cours" />);
  expect(racine.root.findByType(TextInput).props.accessibilityLabel).toBe('Rechercher un cours');
  expect(croix(racine)).toHaveLength(0);
});

test('la croix efface la recherche', () => {
  const onChange = jest.fn();
  const racine = rendre(<Recherche valeur="algè" onChange={onChange} libelle="Rechercher un cours" />);
  act(() => croix(racine)[0].props.onPress());
  expect(onChange).toHaveBeenCalledWith('');
});
