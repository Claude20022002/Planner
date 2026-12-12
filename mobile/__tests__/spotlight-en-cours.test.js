// Rôle : régression (essai du 9 déc.) : la carte du moment de l'accueil ne dit « En cours » qu'une fois.
import React from 'react';
import { act, create } from 'react-test-renderer';
import { Text } from 'react-native';

jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
jest.mock('react-native-reanimated', () => {
  const { View } = require('react-native');
  return { __esModule: true, default: { View }, useReducedMotion: () => true };
});
jest.mock('../src/theme', () => ({
  couleurStatut: () => '#a00',
  fondStatut: () => '#fee',
  fondTeinte: () => '#eef',
  lineColor: () => '#0a0',
  useTheme: () => ({ couleurs: { accent: '#00f', lettre: '#111', lettreAttenuee: '#666' } }),
}));
// les icônes Lucide sont en modules ES, que Jest ne charge pas ici
jest.mock('lucide-react-native/icons/book-open', () => () => null);
jest.mock('lucide-react-native/icons/map-pin', () => () => null);
jest.mock('lucide-react-native/icons/user-round', () => () => null);
jest.mock('../src/ui/Icone', () => () => null);
jest.mock('react-i18next', () => ({ useTranslation: () => ({ t: (cle) => cle, i18n: { language: 'fr' } }) }));
global.IS_REACT_ACT_ENVIRONMENT = true;

const Spotlight = require('../src/board/Spotlight').default;

const seance = { course: 'Cours fictif', courseCode: 'X1', courseType: 'CM', start: new Date('2026-12-09T09:00:00Z'), startLabel: '09:00', endLabel: '10:30', room: 'B12', status: 'prevu', distanciel: false };
const monter = (phase) => {
  let rendu;
  act(() => {
    rendu = create(<Spotlight seance={seance} phase={phase} maintenant={new Date(phase === 'live' ? '2026-12-09T09:20:00Z' : '2026-12-09T08:40:00Z')} supports={[]} onPress={() => {}} />);
  });
  return rendu;
};
const textes = (rendu) => rendu.root.findAllByType(Text).map((n) => [].concat(n.props.children).join(''));

test('en cours : la pastille dit l\'état, aucun second texte ne le répète', () => {
  const rendu = monter('live');
  const lus = textes(rendu);
  expect(lus.filter((x) => x === 'status.live')).toHaveLength(1);
  expect(lus).not.toContain('board.startedAgo');
  const etiquette = rendu.root.findAll((n) => typeof n.props.accessibilityLabel === 'string' && n.props.accessibilityLabel.startsWith('status.'))[0].props.accessibilityLabel;
  expect(etiquette.startsWith('status.live. Cours fictif')).toBe(true);
});

test('à venir : la pastille et le délai restent tous deux', () => {
  const lus = textes(monter('next'));
  expect(lus).toContain('status.next');
  expect(lus).toContain('board.startsIn');
});
