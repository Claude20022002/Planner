// Rôle : aide des tests qui montent un écran entier : doublures communes (icônes, navigation, traduction en vrai français, mouvement), montage et recherche par étiquette lue.
/* global __dirname, afterEach */
import fs from 'fs';
import path from 'path';
import React from 'react';

const SRC = path.join(__dirname, '..', 'src');

const fichiers = (dossier) => fs.readdirSync(dossier, { withFileTypes: true }).flatMap((e) => {
  const chemin = path.join(dossier, e.name);
  return e.isDirectory() ? fichiers(chemin) : [chemin];
});

/** Chaque icône Lucide de src/ devient un composant nommé : ses modules ES ne se chargent pas dans Jest */
const iconesUtilisees = () => new Set(fichiers(SRC).filter((f) => /\.jsx?$/.test(f)).flatMap((f) => fs.readFileSync(f, 'utf8').match(/lucide-react-native\/icons\/[a-z0-9-]+/g) ?? []));

/**
 * Pose les doublures, puis l'écran se charge avec `require` (après cet appel).
 * `routeur` : objet partagé avec le test ; `parametres` : ceux de l'adresse ; `langue` : 'fr' ou 'en'.
 */
export function doublerEcrans(jest, { routeur = {}, parametres = {}, langue = 'fr' } = {}) {
  global.IS_REACT_ACT_ENVIRONMENT = true;
  // Le premier écran chargé compile tout ce qu'il importe : plus de 5 s quand la suite entière tourne
  jest.setTimeout(30000);
  Object.assign(routeur, { push: jest.fn(), replace: jest.fn(), back: jest.fn(), canGoBack: () => true, ...routeur });
  jest.doMock('@react-native-async-storage/async-storage', () => jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'));
  const navigation = { setOptions: jest.fn() };
  jest.doMock('expo-router', () => ({
    useRouter: () => routeur,
    useNavigation: () => navigation,
    useLocalSearchParams: () => parametres,
    useFocusEffect: (effet) => jest.requireActual('react').useEffect(effet, [effet]),
    Redirect: () => null,
    // `routeur.retenue` : ce que l'écran demande avant de se laisser quitter, ou null
    usePreventRemove: (retenir, demander) => jest.requireActual('react').useEffect(() => {
      routeur.retenue = retenir ? demander : null;
      return () => { routeur.retenue = null; };
    }),
  }));
  jest.doMock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
  jest.doMock('expo-network', () => {
    const etat = { isConnected: true };
    return { useNetworkState: jest.fn(() => etat), getNetworkStateAsync: jest.fn(async () => etat) };
  });
  jest.doMock('react-native-reanimated', () => {
    const { View } = jest.requireActual('react-native');
    const valeur = (v) => ({ value: v, get: () => v, set: () => {} });
    const { useRef, useState } = jest.requireActual('react');
    const rendre = (v) => v;
    return {
      __esModule: true,
      default: { View, createAnimatedComponent: rendre },
      useReducedMotion: () => true,
      // Le même objet d'un rendu à l'autre, comme la vraie
      useSharedValue: (v) => useState(() => valeur(v))[0],
      useAnimatedStyle: (f) => f(),
      useAnimatedRef: () => useRef(null),
      useAnimatedScrollHandler: (h) => (e) => h.onScroll?.(e.nativeEvent),
      scrollTo: jest.fn(),
      withSpring: rendre, withTiming: jest.fn(rendre), withSequence: rendre, withDelay: rendre,
      Easing: { bezier: () => 0, out: () => 0, cubic: 0 },
    };
  });
  jest.doMock('react-native-worklets', () => ({ scheduleOnRN: (f, ...args) => f(...args) }));
  // Un geste est sa configuration : un test appelle ses étapes (onUpdate, onDeactivate) à la main
  jest.doMock('react-native-gesture-handler', () => {
    const { View } = jest.requireActual('react-native');
    return { GestureHandlerRootView: View, GestureDetector: ({ children }) => children, usePanGesture: jest.fn((g) => g), useNativeGesture: jest.fn((g) => g) };
  });
  for (const icone of iconesUtilisees()) {
    const nom = `icone-${icone.split('/').pop()}`;
    jest.doMock(icone, () => ({ __esModule: true, default: nom }));
  }
  jest.doMock('../src/ui/Icone', () => {
    const { createElement } = jest.requireActual('react');
    return { __esModule: true, default: ({ de, ...props }) => createElement(de, props) };
  });
  const { act, create } = require('react-test-renderer');
  const i18n = require('../src/i18n').default;
  i18n.changeLanguage(langue);
  // Un écran laissé monté garde ses minuteurs : ils partiraient après la fin du test, et la CI deviendrait instable
  const montes = [];
  afterEach(() => act(() => { for (const rendu of montes.splice(0)) rendu.unmount(); }));

  return {
    act,
    /** Monte l'élément et laisse finir ses lectures */
    monter: async (Composant, props) => {
      let rendu;
      await act(async () => { rendu = create(React.createElement(Composant, props)); });
      montes.push(rendu);
      await act(async () => {});
      return rendu;
    },
  };
}

/** Éléments natifs qui portent cette étiquette lue (un seul par zone, pas les composants qui l'ont transmise) */
export const parEtiquette = (rendu, libelle) => rendu.root.findAll((n) => typeof n.type === 'string' && (libelle instanceof RegExp ? libelle.test(n.props.accessibilityLabel ?? '') : n.props.accessibilityLabel === libelle));

export const parRole = (rendu, role) => rendu.root.findAll((n) => typeof n.type === 'string' && n.props.accessibilityRole === role);

/** Tout le texte écrit à l'écran, dans l'ordre */
export const texteEcrit = (rendu) => {
  const lire = (n) => (n === null || n === undefined ? [] : typeof n === 'string' ? [n] : Array.isArray(n) ? n.flatMap(lire) : lire(n.children));
  return lire(rendu.toJSON()).join(' ');
};

/** Composant appuyable qui porte cette étiquette, ou ce texte */
export const bouton = (rendu, libelle) => rendu.root.findAll((n) => typeof n.props.onPress === 'function' && (n.props.accessibilityLabel === libelle || ecrits(n).includes(libelle)))[0];
const ecrits = (n) => n.findAll((x) => x.type === 'Text').map((x) => [x.props.children].flat().join(''));
