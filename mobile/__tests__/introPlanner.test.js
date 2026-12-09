// Rôle : l'ouverture animée se monte, passe d'un appui, et rend la main à l'heure (avenant 1 du plan MOB-ab-c).
import React from 'react';
import { act, create } from 'react-test-renderer';
import { TEMPS } from '../src/intro/sequence';

// Reanimated minimal : le vrai exige les modules natifs de worklets, absents de Jest
jest.mock('react-native-reanimated', () => {
  const { View } = require('react-native');
  return {
    __esModule: true,
    default: { View },
    Easing: { bezier: () => (x) => x },
    useReducedMotion: () => false,
    useSharedValue: (valeur) => ({ value: valeur }),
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
