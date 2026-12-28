// Rôle : MOB-21 B1, les résultats en crédits ou en coefficients selon le réglage de l'école ; notes d'épreuve lisibles, jamais le rang.
import React from 'react';
import { act, create } from 'react-test-renderer';
import { Text } from 'react-native';
import EcranResultats from '../src/app/etudes/resultats';
import EcranResultat from '../src/app/etudes/resultat';
import { lirePublications, vueDetail } from '../src/etudes/resultatsApi';

// La feuille des choix charge le moteur d'animation, qui ne démarre pas hors d'un téléphone
jest.mock('../src/verre/Defilement', () => require('../aides-test/feuille'));
jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

jest.setTimeout(60000);

const mockRoute = { params: {}, push: jest.fn(), back: jest.fn() };

jest.mock('../../shared/dates.js', () => {
  const reel = jest.requireActual('../../shared/dates.js');
  return { ...reel, aujourdhui: () => '2026-10-15' };
});
jest.mock('../src/api/client', () => ({ planner: jest.fn(), entetesAuthentifies: () => ({}) }));
jest.mock('../src/auth/AuthContext', () => ({ useAuth: () => ({ utilisateur: { id_user: 1 } }) }));
jest.mock('expo-router', () => ({
  useRouter: () => mockRoute,
  useLocalSearchParams: () => mockRoute.params,
  useFocusEffect: (callback) => require('react').useEffect(callback, [callback]),
}));
jest.mock('react-i18next', () => ({ useTranslation: () => ({ i18n: { language: 'fr' }, t: (cle) => cle }) }));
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
jest.mock('lucide-react-native/icons/arrow-left', () => () => null);
jest.mock('lucide-react-native/icons/calendar-x', () => () => null);
jest.mock('lucide-react-native/icons/check', () => () => null);
jest.mock('lucide-react-native/icons/chevron-right', () => () => null);
jest.mock('lucide-react-native/icons/circle-alert', () => () => null);
jest.mock('lucide-react-native/icons/circle-check', () => () => null);
jest.mock('lucide-react-native/icons/circle-x', () => () => null);
jest.mock('lucide-react-native/icons/hourglass', () => () => null);
jest.mock('lucide-react-native/icons/x', () => () => null);
jest.mock('../src/verre/Feuille', () => require('../aides-test/feuille'));

const { planner } = require('../src/api/client');

const ANNEES = [{
  id_annee: 2, libelle: '2026-2027', active: true, date_debut: '2026-09-01', date_fin: '2027-07-15',
  periodes: [{ id_periode: 9, libelle: 'S1', date_debut: '2026-09-01', date_fin: '2027-01-15' }],
}];

const SEMESTRE = { id_contexte: 4, niveau: 1, semestre_cursus: 1, publie_le: '2026-12-01', moyenne_semestre: 12, credits_acquis: 30, decision: 'valide' };

/** Réponse du détail en coefficients (contrat de Codex, 22 déc.) : marqueur et coefficients de la maquette publiée. */
const DETAIL = {
  ...SEMESTRE, format: 'unites', echelle: 20, rang: 'premier', mode_affichage_resultats: 'coefficients',
  lignes_modules: [],
  unites: [{
    id_unite: 1, libelle: 'Mathématiques', moyenne: 12, credits: 6, credits_acquis: 6, coefficient: '4.5', etat: 'valide', rang: 2,
    matieres: [
      { id_module: 1, libelle: 'Analyse', moyenne: 13, coefficient: '3', etat: 'valide', epreuves: [
        { id_epreuve: 3, libelle: 'Contrôle écrit', type: 'Écrit', date: '2026-11-10', tentative: 1, etat: 'note', note: 13, bareme: 20 },
      ] },
      { id_module: 2, libelle: 'Algèbre', moyenne: 11, coefficient: 2, etat: 'valide', epreuves: [] },
    ],
  }],
};

global.IS_REACT_ACT_ENVIRONMENT = true;
let rendu;
const lus = () => rendu.root.findAllByType(Text).map((n) => [].concat(n.props.children).join('')).join(' | ');

beforeEach(() => {
  jest.clearAllMocks();
  mockRoute.params = {};
});
afterEach(() => { if (rendu) act(() => rendu.unmount()); rendu = null; });

test('en coefficients : module, puis matières avec moyenne et coefficient ; notes d’épreuve lisibles ; ni crédits ni rang', async () => {
  mockRoute.params = { id: '4' };
  planner.mockResolvedValue(DETAIL);
  await act(async () => { rendu = create(<EcranResultat />); });
  const texte = lus();
  expect(texte).toMatch(/Module · Mathématiques[\s\S]*Coefficient 4,5[\s\S]*Matière · Analyse[\s\S]*13,00 \/ 20[\s\S]*Coefficient 3[\s\S]*Contrôle écrit[\s\S]*13 \/ 20/);
  expect(texte).toMatch(/Matière · Algèbre[\s\S]*11,00 \/ 20[\s\S]*Coefficient 2/);
  expect(texte).not.toMatch(/crédits/);
  expect(texte).not.toMatch(/premier/);
});

test('sans marqueur, le détail reste en crédits, même si un coefficient traîne dans la réponse', async () => {
  mockRoute.params = { id: '4' };
  planner.mockResolvedValue({ ...DETAIL, mode_affichage_resultats: undefined });
  await act(async () => { rendu = create(<EcranResultat />); });
  const texte = lus();
  expect(texte).toContain('30 crédits');
  expect(texte).toContain('6 crédits sur 6');
  expect(texte).not.toContain('Coefficient');
  expect(texte).toContain('Contrôle écrit');
});

test('une publication historique en coefficients montre le coefficient de chaque module', async () => {
  mockRoute.params = { id: '4' };
  planner.mockResolvedValue({
    ...SEMESTRE, mode_affichage_resultats: 'coefficients',
    lignes_modules: [{ id_module: 8, libelle: 'Algorithmique', moyenne: 12, credits_acquis: 6, coefficient: 2.5, etat: 'valide' }],
  });
  await act(async () => { rendu = create(<EcranResultat />); });
  const texte = lus();
  expect(texte).toMatch(/Algorithmique[\s\S]*Coefficient 2,5/);
  expect(texte).not.toMatch(/crédits/);
});

test.each([
  ['en crédits', { mode_affichage_resultats: 'credits' }, true],
  ['en coefficients', { mode_affichage_resultats: 'coefficients' }, false],
  ['sans marqueur', {}, true],
  ['avec un mode inconnu', { mode_affichage_resultats: 'autre' }, true],
])('la carte du semestre %s suit la réponse de la liste', async (_cas, reglage, creditsVisibles) => {
  planner.mockImplementation(async (chemin) => (
    chemin === '/calendrier/annees' ? ANNEES : { publications: [SEMESTRE], total: 1, page: 1, limite: 20, ...reglage }
  ));
  await act(async () => { rendu = create(<EcranResultats />); });
  const texte = lus();
  expect(texte).toContain('12,00 / 20');
  expect(texte.includes('30 crédits')).toBe(creditsVisibles);
  const libelles = rendu.root.findAll((n) => n.props.accessibilityRole === 'button')
    .map((n) => n.props.accessibilityLabel);
  const libelleCarte = libelles.find((libelle) => libelle?.includes('12,00 / 20'));
  expect(libelleCarte).toBeDefined();
  expect(libelleCarte.includes('30 crédits')).toBe(creditsVisibles);
});

test('la liste blanche garde le réglage à la racine même lorsque la page est vide', async () => {
  planner.mockResolvedValue({ publications: [], total: 0, page: 2, limite: 10, mode_affichage_resultats: 'coefficients', rang: 1 });
  await expect(lirePublications()).resolves.toEqual({
    publications: [], total: 0, page: 2, limite: 10, mode_affichage_resultats: 'coefficients',
  });
});

test('liste blanche : un mode inconnu vaut « crédits », le coefficient passe, pas le rang', () => {
  expect(vueDetail({ ...DETAIL, mode_affichage_resultats: 'autre' }).mode_affichage_resultats).toBe('credits');
  const vue = vueDetail(DETAIL);
  expect(vue.mode_affichage_resultats).toBe('coefficients');
  expect(vue.unites[0].coefficient).toBe('4.5');
  expect(vue.unites[0].matieres[1].coefficient).toBe(2);
  expect(vue).not.toHaveProperty('rang');
  expect(vue.unites[0]).not.toHaveProperty('rang');
});
