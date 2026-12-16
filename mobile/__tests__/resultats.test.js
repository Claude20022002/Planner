// Rôle : résultats publiés et filtre des absences, avec un faux service (VSC-08, étape 4).
import fs from 'fs';
import path from 'path';
import React from 'react';
import { act, create } from 'react-test-renderer';
import { Text } from 'react-native';
import EcranResultats from '../src/app/etudes/resultats';
import EcranResultat from '../src/app/etudes/resultat';
import EcranAbsences from '../src/app/etudes/absences';
import { cheminPublications, formaterMoyenne, vueDetail } from '../src/etudes/resultatsApi';

jest.setTimeout(20000);

const mockRoute = { params: {}, push: jest.fn(), back: jest.fn() };
const mockSession = { id: 1 };

jest.mock('../../shared/dates.js', () => {
  const reel = jest.requireActual('../../shared/dates.js');
  return { ...reel, aujourdhui: () => '2026-10-15' };
});
jest.mock('../src/api/client', () => {
  class ErreurApi extends Error {
    constructor(statut, message, code) {
      super(message || '');
      this.statut = statut;
      this.code = code;
    }
  }
  return { ErreurApi, planner: jest.fn(), entetesAuthentifies: () => ({}) };
});
jest.mock('../src/auth/AuthContext', () => ({
  useAuth: () => ({ utilisateur: { id_user: mockSession.id } }),
}));
jest.mock('expo-router', () => ({
  useRouter: () => mockRoute,
  useLocalSearchParams: () => mockRoute.params,
  useFocusEffect: (callback) => require('react').useEffect(callback, [callback]),
}));
jest.mock('react-i18next', () => ({
  useTranslation: () => ({ i18n: { language: 'fr' }, t: (cle) => cle }),
}));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ bottom: 0 }) }));
jest.mock('../src/theme', () => ({ useTheme: () => ({ couleurs: {} }) }));
jest.mock('../src/board/Ecran', () => {
  const { View: Vue, Text: Texte } = require('react-native');
  return { __esModule: true, default: ({ children }) => <Vue>{children}</Vue>, Message: ({ children }) => <Texte>{children}</Texte> };
});
jest.mock('../src/ui/Appui', () => {
  const { View: Vue } = require('react-native');
  return (props) => <Vue {...props} />;
});
jest.mock('../src/ui/BoutonEntete', () => () => null);
jest.mock('../src/ui/Squelette', () => ({ SqueletteListe: () => null }));
jest.mock('../src/etudes/Diagrammes', () => () => null);
jest.mock('lucide-react-native/icons/arrow-left', () => () => null);
jest.mock('lucide-react-native/icons/calendar-x', () => () => null);
jest.mock('lucide-react-native/icons/check', () => () => null);
jest.mock('lucide-react-native/icons/circle-alert', () => () => null);
jest.mock('lucide-react-native/icons/circle-check', () => () => null);
jest.mock('lucide-react-native/icons/circle-x', () => () => null);
jest.mock('lucide-react-native/icons/hourglass', () => () => null);
jest.mock('lucide-react-native/icons/chevron-right', () => () => null);
jest.mock('lucide-react-native/icons/x', () => () => null);
jest.mock('../src/verre/Feuille', () => require('../aides-test/feuille'));

const { ErreurApi, planner } = require('../src/api/client');

const ANNEES = [{
  id_annee: 2, libelle: '2026-2027', active: true, date_debut: '2026-09-01', date_fin: '2027-07-15',
  periodes: [
    { id_periode: 9, libelle: 'S1', date_debut: '2026-09-01', date_fin: '2027-01-15' },
    { id_periode: 10, libelle: 'S2', date_debut: '2027-02-01', date_fin: '2027-06-30' },
  ],
}];

const PUBLICATION = {
  id_contexte: 4, niveau: 1, semestre_cursus: 1, publie_le: '2026-12-01',
  moyenne_semestre: 10, credits_acquis: 30, decision: 'valide', rang: 'premier', note_epreuve: 19.75,
  lignes_modules: [{ id_module: 8, libelle: 'Algorithmique', moyenne: 12, etat: 'valide', credits_acquis: 6, note: 18, rang: 'premier' }],
};

global.IS_REACT_ACT_ENVIRONMENT = true;
let rendu;
const textes = () => rendu.root.findAllByType(Text).map((n) => [].concat(n.props.children).join(''));
const appuyer = (libelle) => rendu.root.findAll((n) => n.props.accessibilityLabel === libelle)[0].props.onPress();

beforeEach(() => {
  jest.clearAllMocks();
  mockSession.id = 1;
  mockRoute.params = {};
  mockRoute.push.mockReset();
});

afterEach(() => { if (rendu) act(() => rendu.unmount()); });

test('10,00 en français et 10.00 en anglais, sans note d’épreuve ni rang', () => {
  expect(formaterMoyenne(10, 'fr')).toBe('10,00');
  expect(formaterMoyenne(10, 'en')).toBe('10.00');
  expect(formaterMoyenne(null, 'fr')).toBeNull();
  const vue = vueDetail(PUBLICATION);
  expect(vue).not.toHaveProperty('rang');
  expect(vue).not.toHaveProperty('note_epreuve');
  expect(vue.lignes_modules[0]).not.toHaveProperty('note');
  expect(vue.lignes_modules[0]).not.toHaveProperty('rang');
  expect(cheminPublications({ annee: 2, page: 1 })).toBe('/evaluations/mes-publications?page=1&limite=20&annee=2');
  expect(cheminPublications({ annee: 2, periode: 9 })).toBe('/evaluations/mes-publications?page=1&limite=20&annee=2&periode=9');
});

test('la liste montre la moyenne, les crédits et la décision, pas le rang', async () => {
  planner.mockImplementation(async (chemin) => (
    chemin === '/calendrier/annees'
      ? ANNEES
      : { publications: [PUBLICATION], total: 1, page: 1, limite: 20 }
  ));
  await act(async () => { rendu = create(<EcranResultats />); });
  const lus = textes().join(' ');
  expect(lus).toContain('10,00 / 20');
  expect(lus).toContain('Semestre validé');
  expect(lus).toContain('30');
  expect(lus).not.toContain('premier');
  expect(lus).not.toContain('19,75');
  expect(planner).toHaveBeenCalledWith('/evaluations/mes-publications?page=1&limite=20&annee=2&periode=9');
  await act(async () => { appuyer('S1'); });
  await act(async () => { appuyer('Toute l’année'); });
  expect(planner).toHaveBeenLastCalledWith('/evaluations/mes-publications?page=1&limite=20&annee=2');
  const ligne = rendu.root.findAll((n) => String(n.props.accessibilityLabel || '').includes('10,00'))[0];
  await act(async () => { ligne.props.onPress(); });
  expect(mockRoute.push).toHaveBeenCalledWith({ pathname: '/etudes/resultat', params: { id: '4' } });
  expect(JSON.stringify(mockRoute.push.mock.calls[0][0].params)).not.toMatch(/moyenne|rang|note/);
});

test('sans réseau : la phrase de connexion, aucun chiffre, rien dans le cache', async () => {
  planner.mockRejectedValue(new ErreurApi(0, 'coupé', 'RESEAU'));
  await act(async () => { rendu = create(<EcranResultats />); });
  expect(textes().join(' ')).toContain('Pas de connexion. Vos notes s’afficheront dès votre retour en ligne.');
  expect(textes().join(' ')).not.toContain('10,00');
  expect(planner).toHaveBeenCalledTimes(1);
  const src = ['app/etudes/resultats.jsx', 'app/etudes/resultat.jsx', 'etudes/resultatsApi.js']
    .map((nom) => fs.readFileSync(path.join(__dirname, '../src', nom), 'utf8')).join('\n');
  expect(src).not.toMatch(/planner\.cache|AsyncStorage|useEcranEtudes/);
});

test('un 404 ne garde pas le semestre du compte précédent', async () => {
  mockRoute.params = { id: '4' };
  planner.mockImplementation(async () => (mockSession.id === 1 ? PUBLICATION : Promise.reject(new ErreurApi(404, 'absent'))));
  await act(async () => { rendu = create(<EcranResultat />); });
  expect(textes().join(' ')).toContain('10,00 / 20');
  expect(textes().join(' ')).toContain('Algorithmique');
  expect(textes().join(' ')).toContain('Module validé');
  mockSession.id = 2;
  await act(async () => { rendu.update(<EcranResultat />); });
  const lus = textes().join(' ');
  expect(lus).toContain('Les notes de ce semestre ne sont pas encore publiées.');
  expect(lus).not.toContain('10,00');
  expect(lus).not.toContain('Algorithmique');
});

test('les absences demandent du et au du semestre, et une réponse ancienne ne gagne pas', async () => {
  let finAncien;
  let lectures = 0;
  planner.mockImplementation(async (chemin) => {
    if (chemin === '/calendrier/annees') return ANNEES;
    if (chemin === '/justificatifs/mes') return { data: [] };
    if (String(chemin).startsWith('/justificatifs/absences')) {
      lectures += 1;
      if (lectures === 1) return new Promise((resoudre) => { finAncien = () => resoudre({ data: [{ id_affectation: 1, date: '2026-10-01', cours: 'Ancien', etat: 'a_justifier', peut_deposer: false }] }); });
      return { data: [{ id_affectation: 2, date: '2026-10-02', cours: 'Nouveau', etat: 'a_justifier', peut_deposer: false }] };
    }
    return { data: [] };
  });
  await act(async () => { rendu = create(<EcranAbsences />); });
  expect(planner.mock.calls.some(([chemin]) => chemin === '/justificatifs/absences?du=2026-09-01&au=2027-01-15')).toBe(true);
  expect(textes().join(' ')).toContain('Nouveau');
  await act(async () => { finAncien(); });
  expect(textes().join(' ')).toContain('Nouveau');
  expect(textes().join(' ')).not.toContain('Ancien');
});
