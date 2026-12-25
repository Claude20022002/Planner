// Rôle : l'heure de l'école avance toute seule. « En cours » part à la fin de la séance, sans recharger les données, et au retour au premier plan.
import React from 'react';
import { act, create } from 'react-test-renderer';
import { AppState, Text } from 'react-native';

jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
jest.mock('react-native-reanimated', () => {
  const { View } = require('react-native');
  return { __esModule: true, default: { View }, useReducedMotion: () => true };
});
jest.mock('../src/theme', () => ({
  couleurStatut: () => '#a00',
  fondStatut: () => '#fee',
  lineColor: () => '#0a0',
  useTheme: () => ({ couleurs: { accent: '#00f', lettre: '#111', lettreAttenuee: '#666' }, sombre: false }),
}));
jest.mock('lucide-react-native/icons/map-pin', () => () => null);
jest.mock('lucide-react-native/icons/user-round', () => () => null);
jest.mock('lucide-react-native/icons/ellipsis-vertical', () => () => null);
jest.mock('../src/auth/AuthContext', () => ({ useAuth: () => null }));
jest.mock('../src/enseignant/seance/ActionsSeance', () => () => null);
jest.mock('../src/ui/Icone', () => () => null);
jest.mock('react-i18next', () => ({ useTranslation: () => ({ t: (cle) => cle, i18n: { language: 'fr' } }) }));
global.IS_REACT_ACT_ENVIRONMENT = true;

const CarteSeance = require('../src/semaine/CarteSeance').default;

const seance = {
  id: 1,
  course: 'Cours fictif',
  courseCode: 'X1',
  courseType: 'CM',
  start: new Date(2026, 11, 16, 9, 0, 0),
  end: new Date(2026, 11, 16, 10, 0, 0),
  startLabel: '09:00',
  endLabel: '10:00',
  room: 'B12',
  teacher: 'M. Essai',
  status: 'confirme',
};

let auChangement = null;

beforeEach(() => {
  jest.useFakeTimers();
  auChangement = null;
  AppState.currentState = 'active';
  jest.spyOn(AppState, 'addEventListener').mockImplementation((type, handler) => {
    if (type === 'change') auChangement = handler;
    return { remove: () => { if (auChangement === handler) auChangement = null; } };
  });
});

afterEach(() => {
  const { oublierMaintenant } = require('../src/hooks/useMaintenant');
  oublierMaintenant();
  jest.useRealTimers();
  jest.restoreAllMocks();
});

const textes = (rendu) => rendu.root.findAllByType(Text).map((n) => [].concat(n.props.children).join(''));
const monter = (instant) => {
  jest.setSystemTime(instant);
  require('../src/hooks/useMaintenant').oublierMaintenant();
  let rendu;
  act(() => { rendu = create(<CarteSeance seance={seance} onPress={() => {}} />); });
  return rendu;
};

test('la pastille « En cours » disparaît à l\'heure de fin, sans rechargement', () => {
  const rendu = monter(new Date(2026, 11, 16, 9, 59, 40));
  expect(textes(rendu)).toContain('app.semaine.enCours');
  act(() => { jest.advanceTimersByTime(19_000); });
  expect(textes(rendu)).toContain('app.semaine.enCours');
  act(() => { jest.advanceTimersByTime(1_000); });
  expect(textes(rendu)).not.toContain('app.semaine.enCours');
  rendu.unmount();
});

test('au retour au premier plan après la fin, la pastille est partie', () => {
  AppState.currentState = 'background';
  const rendu = monter(new Date(2026, 11, 16, 9, 50, 0));
  expect(textes(rendu)).toContain('app.semaine.enCours');
  jest.setSystemTime(new Date(2026, 11, 16, 10, 5, 0));
  AppState.currentState = 'active';
  act(() => { auChangement('active'); });
  expect(textes(rendu)).not.toContain('app.semaine.enCours');
  rendu.unmount();
});
