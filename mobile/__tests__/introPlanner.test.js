// Rôle : l'ouverture animée se monte, passe d'un appui, et rend la main à l'heure (avenant 1 du plan MOB-ab-c).
import React from 'react';
import { act, create } from 'react-test-renderer';
import { TEMPS } from '../src/intro/sequence';

// Reanimated minimal : le vrai exige les modules natifs de worklets, absents de Jest
jest.mock('react-native-reanimated', () => {
  const { View } = require('react-native');
  return {
    __esModule: true,
    default: { View, createAnimatedComponent: (Composant) => Composant },
    Easing: { bezier: () => (x) => x },
    useReducedMotion: () => false,
    // Stable d'un rendu à l'autre, comme la vraie (sinon tout nouveau rendu relancerait la séquence)
    useSharedValue: (valeur) => require('react').useRef({ value: valeur }).current,
    useAnimatedStyle: (fabrique) => fabrique(),
    withDelay: (_retard, valeur) => valeur,
    withTiming: (valeur) => valeur,
    withSpring: (valeur) => valeur,
    withSequence: (...etapes) => etapes[etapes.length - 1],
  };
});
jest.mock('react-native-svg', () => {
  const { View } = require('react-native');
  const Bloc = ({ children }) => <View>{children}</View>;
  return { __esModule: true, default: Bloc, G: Bloc, Path: Bloc };
});
jest.mock('react-i18next', () => ({ useTranslation: () => ({ t: (cle) => cle }) }));

const IntroPlanner = require('../src/intro/IntroPlanner').default;

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

const monter = (props) => {
  let rendu;
  act(() => {
    rendu = create(<IntroPlanner logo={null} produit="Planner" police={null} {...props} />);
  });
  return rendu;
};

test('rend la main à la fin du minutage, même sans logo d\'école', () => {
  const onFin = jest.fn();
  monter({ onFin });
  expect(onFin).not.toHaveBeenCalled();
  act(() => { jest.advanceTimersByTime(TEMPS.total); });
  expect(onFin).toHaveBeenCalled();
});

test('un appui sur l\'écran rend la main tout de suite', () => {
  const onFin = jest.fn();
  const rendu = monter({ onFin, logo: 'https://ecole.test/logo?v=1' });
  act(() => { rendu.root.findAll((n) => typeof n.props.onPress === 'function')[0].props.onPress(); });
  expect(onFin).toHaveBeenCalledTimes(1);
});

describe('régression (essai du 9 déc.) : le plan de l\'école ne déborde plus', () => {
  // eslint-disable-next-line global-require
  const { CADRE_LOGO, MARGE_ECOLE, tailleLogoEcole } = require('../src/intro/sequence');

  test.each([320, 360, 390, 430])('à %i px, le logo et son cadre tiennent dans l\'écran, marges comprises', (largeur) => {
    const { width, height } = tailleLogoEcole(largeur);
    expect(width + 2 * CADRE_LOGO.cote + 2 * MARGE_ECOLE).toBeLessThanOrEqual(largeur);
    expect(width).toBeLessThanOrEqual(256);
    expect(height / width).toBeCloseTo(104 / 256, 1);
  });

  test('le plan de l\'école n\'est plus dans la boîte du logo Planner', () => {
    // eslint-disable-next-line global-require
    const source = require('fs').readFileSync(require('path').join(__dirname, '..', 'src', 'intro', 'IntroPlanner.jsx'), 'utf8');
    expect(source).toMatch(/tailleLogoEcole\(largeurEcran\)/);
    expect(source).not.toMatch(/logo: \{ width: 256/);
  });
});

test('régression (essai du 9 déc.) : le nom de l\'école reçu en cours d\'animation ne la relance pas', () => {
  const onFin = jest.fn();
  const rendu = monter({ onFin, nom: null });
  act(() => { jest.advanceTimersByTime(1000); });
  act(() => { rendu.update(<IntroPlanner logo={null} produit="Planner" police={null} nom="École d'essai" onFin={onFin} />); });
  act(() => { jest.advanceTimersByTime(TEMPS.total - 1000); });
  expect(onFin).toHaveBeenCalledTimes(1);
});

describe("régression (essai du 9 déc.) : l'ouverture était mal cadrée", () => {
  /* eslint-disable global-require */
  const fs = require('fs');
  const path = require('path');
  const { StyleSheet } = require('react-native');
  const { PAGES, dimensions } = require('../src/intro/horloge');
  /* eslint-enable global-require */

  test("chaque calque du logo est posé sur les autres, à la taille du logo, au lieu de s'empiler en colonne", () => {
    const D = dimensions(232);
    const rendu = monter({ onFin: jest.fn() });
    const calques = rendu.root.findAll((n) => {
      const s = StyleSheet.flatten(n.props.style) || {};
      return typeof n.type === 'string' && s.position === 'absolute' && s.width === D.largeur && s.height === D.hauteur;
    });
    // les pages, le cadran et les deux aiguilles
    expect(calques).toHaveLength(PAGES.length + 3);
  });

  test("aucun style fixe ne passe par Animated.View dans l'ouverture (NativeWind le perd)", () => {
    const source = fs.readFileSync(path.join(__dirname, '..', 'src', 'intro', 'IntroPlanner.jsx'), 'utf8');
    expect(source).not.toMatch(/<Animated\.View/);
  });

  test("absoluteFillObject n'est plus employé : il n'existe plus en React Native 0.86 (l'école tombait sous le logo)", () => {
    const fichiers = [];
    const parcourir = (dossier) => {
      for (const e of fs.readdirSync(dossier, { withFileTypes: true })) {
        const chemin = path.join(dossier, e.name);
        if (e.isDirectory()) parcourir(chemin);
        else if (/\.(js|jsx)$/.test(e.name)) fichiers.push(chemin);
      }
    };
    parcourir(path.join(__dirname, '..', 'src'));
    const fautifs = fichiers.filter((f) => /absoluteFillObject/.test(fs.readFileSync(f, 'utf8').replace(/\/\/.*$/gm, '')));
    expect(fautifs).toEqual([]);
  });
});
