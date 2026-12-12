/**
 * Écran de la page d'un cours, version A (src/app/cours/[classe].jsx) : nom sans code, prochaines
 * séances avec leur statut en mot, supports par section (un document ouvre sa fiche), ligne vers
 * les documents du module ; sans espace de classe, la phrase « aucun support ». Données fictives.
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
const mockPush = jest.fn();
jest.mock('expo-router', () => ({ useRouter: () => ({ push: mockPush, back: jest.fn(), canGoBack: () => true }), useLocalSearchParams: () => ({ classe: '4-2', nom: 'Algèbre 1' }) }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('../../src/cours/SondagesOuverts', () => () => null);
jest.mock('../../src/documents/fichiers', () => ({ dejaTelecharge: () => false, formatDe: () => ({ format: 'PDF' }), formatTaille: () => '2 Mo' }));
jest.mock('../../src/api/donnees', () => ({ chargerSondages: jest.fn(async () => ({ actif: false })), lienSupport: jest.fn() }));
const mockCours = { current: null };
jest.mock('../../src/a/useCours', () => () => ({ donnees: mockCours.current, etat: { erreur: false, horsLigne: false, le: null, rafraichit: false }, recharger: jest.fn(), rafraichir: jest.fn() }));

import React from 'react';
import { Text } from 'react-native';
import { act, create } from 'react-test-renderer';
import '../../src/a/textes';
import PageCours from '../../src/app/cours/[classe]';
import { ThemeProvider } from '../../src/theme';

global.IS_REACT_ACT_ENVIRONMENT = true;

const demain = new Date(Date.now() + 24 * 3600 * 1000);
const seance = { id: 1, courseCode: 'ALG1', course: 'Algèbre 1', date: '2030-01-01', startLabel: '09:00', endLabel: '10:45', start: demain, end: new Date(demain.getTime() + 6300000), status: 'annule', room: 'G-S01', teacher: 'Nadia DUPONT' };
const rendre = () => {
  let racine;
  act(() => {
    racine = create(
      <ThemeProvider preferenceInitiale={{ mode: 'clair' }}>
        <PageCours />
      </ThemeProvider>
    );
  });
  return racine;
};
const textes = (racine) => racine.root.findAllByType(Text).map((n) => [].concat(n.props.children).join(''));

test('séances, supports par section, et documents du module', async () => {
  mockCours.current = {
    code: 'ALG1',
    nom: 'Algèbre 1',
    classe: { id_cours: 4, id_groupe: 2 },
    seances: [seance],
    espace: { sections: [{ id_section: 9, titre: 'Chapitre 1', supports: [{ id_support: 31, type: 'fichier', titre: 'Cours 1', type_mime: 'application/pdf', taille: 2000000 }] }] },
  };
  const racine = rendre();
  const lus = textes(racine);
  expect(lus).toContain('Algèbre 1');
  expect(lus.some((x) => x.includes('09:00 – 10:45'))).toBe(true);
  expect(lus.some((x) => x.startsWith('annulé · salle G-S01') && x.includes('Nadia Dupont'))).toBe(true);
  expect(lus).toContain('Chapitre 1');
  expect(lus).toContain('PDF · 2 Mo');
  const cours1 = racine.root.findAll((n) => n.props.accessibilityLabel === 'Cours 1, PDF · 2 Mo' && n.props.onPress)[0];
  await act(async () => cours1.props.onPress());
  expect(mockPush).toHaveBeenCalledWith(expect.objectContaining({ pathname: '/document/[id]' }));
  expect(lus).toContain('Documents du module');
  act(() => racine.unmount());
});

test('sans espace de classe : la phrase « aucun support »', () => {
  mockCours.current = { code: 'ML', nom: 'Machine Learning', classe: null, seances: [], espace: null };
  const racine = rendre();
  const lus = textes(racine);
  expect(lus).toContain('Aucun support publié pour ce cours.');
  expect(lus).toContain('Aucune séance prévue dans les quatre prochaines semaines.');
  act(() => racine.unmount());
});
