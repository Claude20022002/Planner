// Rôle : vérifie la sélection et le retrait d'un justificatif dans les absences de la version C.
import fs from 'fs';
import path from 'path';
import React from 'react';
import { act, create } from 'react-test-renderer';
import { Alert, ScrollView, Text, View } from 'react-native';
import EcranAbsences from '../src/app/etudes/absences';
import { plageLue } from '../src/etudes/absences';
import { fr } from '../src/etudes/textes';
import { lireAbsences, mesDepots, retirerDepot } from '../src/justificatifs/api';

const mockPush = jest.fn();
jest.mock('react-native-reanimated', () => require('../aides-test/animation'));
jest.mock('../src/ui/haptique', () => ({ reussir: jest.fn(), toucher: jest.fn() }));
jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush }),
  useLocalSearchParams: () => ({}),
  useFocusEffect: (callback) => require('react').useEffect(callback, [callback]),
}));
jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    i18n: { language: 'fr' },
    t: (cle, options) => [cle, ...Object.values(options || {})].join(' '),
  }),
}));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ bottom: 0 }) }));
jest.mock('../src/theme', () => ({ useTheme: () => ({ couleurs: {} }) }));
jest.mock('../src/board/Ecran', () => {
  const { View: Vue, Text: Texte } = require('react-native');
  return {
    __esModule: true,
    default: ({ children }) => <Vue>{children}</Vue>,
    Message: ({ children }) => <Texte>{children}</Texte>,
  };
});
jest.mock('../src/ui/Appui', () => {
  const { View: Vue } = require('react-native');
  return (props) => <Vue {...props} />;
});
jest.mock('../src/ui/BoutonEntete', () => () => null);
jest.mock('lucide-react-native/icons/arrow-left', () => () => null);
jest.mock('lucide-react-native/icons/calendar-x', () => () => null);
jest.mock('lucide-react-native/icons/check', () => () => null);
jest.mock('lucide-react-native/icons/circle-alert', () => () => null);
jest.mock('lucide-react-native/icons/circle-check', () => () => null);
jest.mock('lucide-react-native/icons/circle-x', () => () => null);
jest.mock('lucide-react-native/icons/hourglass', () => () => null);
jest.mock('lucide-react-native/icons/x', () => () => null);
jest.mock('../src/verre/Feuille', () => require('../aides-test/feuille'));
jest.mock('../src/ui/Icone', () => () => null);
jest.mock('../src/ui/Squelette', () => ({ SqueletteListe: () => null }));
jest.mock('../src/etudes/Diagrammes', () => () => null);
jest.mock('../src/justificatifs/api', () => ({
  lireAbsences: jest.fn(),
  mesDepots: jest.fn(),
  retirerDepot: jest.fn(),
}));

global.IS_REACT_ACT_ENVIRONMENT = true;
const prefixe = 'app.justificatifs.';
let rendu;
const noeuds = (racine, type, nom) => racine.findAll((n) => n.type === type && n.props.accessibilityLabel === nom);
const textes = () => rendu.root.findAllByType(Text).map((n) => [].concat(n.props.children).join(''));

beforeEach(async () => {
  jest.clearAllMocks();
  jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  lireAbsences.mockResolvedValue({ depotOuvert: true, absences: [{
    id_affectation: 12, date: '2026-12-03', heure_debut: '08:30', cours: 'Algorithmique',
    etat: 'a_justifier', peut_deposer: true,
  }] });
  mesDepots.mockResolvedValue([{
    id: 7, statut: 'en_attente', depose_le: '2026-12-03T12:00:00Z', seances: [2, 3],
  }]);
  retirerDepot.mockResolvedValue({});
  await act(async () => { rendu = create(<EcranAbsences />); });
});

afterEach(() => {
  act(() => rendu.unmount());
  jest.restoreAllMocks();
});

test('l’instruction et la case sont lisibles, puis la barre fixe indique le choix', () => {
  const liste = rendu.root.findByType(ScrollView);
  expect(textes()).toContain(fr.etudes.absences.intro);
  const nom = ['3 déc.', plageLue('08:30', '', 'fr'), 'Algorithmique', fr.etudes.absences.etats.a_justifier].filter(Boolean).join(', ');
  const caseAbsence = () => noeuds(liste, View, nom)[0];
  expect(caseAbsence().props.accessibilityRole).toBe('checkbox');
  expect(caseAbsence().props.accessibilityState).toEqual({ checked: false, disabled: false });
  act(() => caseAbsence().props.onPress());
  expect(caseAbsence().props.accessibilityState.checked).toBe(true);
  expect(textes()).toContain(prefixe + 'choisies 1');
  expect(noeuds(liste, View, fr.etudes.absences.deposer)).toHaveLength(0);
  const joindre = noeuds(rendu.root, View, fr.etudes.absences.deposer)[0];
  expect(joindre.props.accessibilityRole).toBe('button');
  expect(joindre.props.className).toContain('min-h-[44px]');
  act(() => joindre.props.onPress());
  expect(mockPush).toHaveBeenCalledWith({ pathname: '/etudes/deposer', params: { seances: '12' } });
});

test('un dépôt donne sa date et son nombre d’absences avant son état', () => {
  const liste = textes();
  const position = liste.findIndex((texte) => texte.includes(prefixe + 'depose 3 déc.'));
  expect(position).toBeGreaterThanOrEqual(0);
  expect(liste[position]).toContain(prefixe + 'absencesCouvertes 2');
  expect(liste[position + 1]).toBe(fr.etudes.absences.enAttente);
});

test('rien n’est retiré avant la confirmation et Garder conserve le dépôt', async () => {
  const retirer = noeuds(rendu.root, View, prefixe + 'retirer')[0];
  expect(retirer.props.accessibilityRole).toBe('button');
  expect(retirer.props.className).toContain('min-h-[44px]');
  act(() => retirer.props.onPress());
  const [titre, consequence, actions] = Alert.alert.mock.lastCall;
  expect(titre).toBe(prefixe + 'retirer');
  expect(consequence).toBe(prefixe + 'confirmerRetrait');
  expect(actions.map(({ text }) => text)).toEqual([prefixe + 'garder', prefixe + 'retirer']);
  expect(retirerDepot).not.toHaveBeenCalled();
  expect(actions[0].style).toBe('cancel');
  act(() => actions[0].onPress?.());
  expect(retirerDepot).not.toHaveBeenCalled();
  mesDepots.mockResolvedValue([]);
  await act(async () => { await actions[1].onPress(); });
  expect(retirerDepot).toHaveBeenCalledWith(7);
  expect(noeuds(rendu.root, View, prefixe + 'retirer')).toHaveLength(0);
});

test('les diagrammes viennent sous la liste par mois (MOB-31)', () => {
  const source = fs.readFileSync(path.join(__dirname, '..', 'src', 'app', 'etudes', 'absences.jsx'), 'utf8');
  const synthese = source.indexOf('<SyntheseAbsences');
  const diagrammes = source.indexOf('<Diagrammes');
  const liste = source.indexOf('<ListeMois');
  expect(synthese).toBeGreaterThan(-1);
  expect(liste).toBeGreaterThan(synthese);
  expect(diagrammes).toBeGreaterThan(liste);
});
