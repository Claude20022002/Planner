// Rôle : résultats publiés et filtre des absences, avec un faux service (VSC-08, étape 4).
import fs from 'fs';
import path from 'path';
import React from 'react';
import { act, create } from 'react-test-renderer';
import { Text } from 'react-native';
import EcranResultats from '../src/app/etudes/resultats';
import EcranResultat from '../src/app/etudes/resultat';
import EcranAbsences from '../src/app/etudes/absences';
import { cheminEpreuves, cheminPublications, formaterMoyenne, ordonnerEpreuves, vueDetail } from '../src/etudes/resultatsApi';

jest.mock('react-native-reanimated', () => require('../aides-test/animation'));
jest.mock('../src/ui/haptique', () => ({ reussir: jest.fn(), toucher: jest.fn() }));
jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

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
  const src = ['app/etudes/resultats.jsx', 'app/etudes/resultat.jsx', 'etudes/resultatsApi.js', 'etudes/notesPubliees.jsx', 'etudes/VuesNotes.jsx']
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
    if (String(chemin).startsWith('/presences/absences')) {
      lectures += 1;
      if (lectures === 1) return new Promise((resoudre) => { finAncien = () => resoudre({ depot_ouvert: true, data: [{ id_affectation: 1, date: '2026-10-01', cours: 'Ancien', etat: 'a_justifier', peut_deposer: false }] }); });
      return { depot_ouvert: true, data: [{ id_affectation: 2, date: '2026-10-02', cours: 'Nouveau', etat: 'a_justifier', peut_deposer: false }] };
    }
    return { data: [] };
  });
  await act(async () => { rendu = create(<EcranAbsences />); });
  expect(planner.mock.calls.some(([chemin]) => chemin === '/presences/absences?du=2026-09-01&au=2027-01-15')).toBe(true);
  expect(textes().join(' ')).toContain('Nouveau');
  await act(async () => { finAncien(); });
  expect(textes().join(' ')).toContain('Nouveau');
  expect(textes().join(' ')).not.toContain('Ancien');
});

const EPREUVES = [
  { id_contexte: 4, id_epreuve: 3, id_unite: 1, id_module: 2, libelle: 'Présentation', type: 'Oral', date: '2031-10-13', tentative: 1, etat: 'note', note: 13, bareme: 20, libelle_unite: 'Méthodes', libelle_matiere: 'Expression', rang: 'premier', id_etudiant: 9 },
  { id_contexte: 4, id_epreuve: 1, id_unite: 1, id_module: 2, libelle: 'Exercices', type: 'Examen écrit', date: '2031-11-04', tentative: 2, etat: 'note', note: 12, bareme: 20, note_retenue: 10, libelle_unite: 'Méthodes', libelle_matiere: 'Analyse', motif_absence: 'secret' },
  { id_contexte: 4, id_epreuve: 4, id_unite: 2, id_module: 5, libelle: 'Rattrapage sans jour', type: 'Oral', date: null, tentative: 2, etat: 'absent', note: null, bareme: 20, libelle_unite: 'Pratique', libelle_matiere: 'Atelier' },
  { id_contexte: 4, id_epreuve: 2, id_unite: 2, id_module: 5, libelle: 'Prototype', type: 'Projet', date: '2031-10-20', tentative: 1, etat: 'note', note: 7, bareme: 10, libelle_unite: 'Pratique', libelle_matiere: 'Atelier' },
];

const PUBLICATION_UNITES = {
  ...PUBLICATION,
  format: 'unites',
  echelle: 20,
  id_etudiant: 9,
  rang: 'premier',
  unites: [{
    id_unite: 1, libelle: 'Méthodes', moyenne: 11, credits: 6, credits_acquis: 6, etat: 'valide', rang: 'premier',
    matieres: [{
      id_module: 2, libelle: 'Analyse', moyenne: 10, etat: 'valide', note: 18, rang: 'premier',
      epreuves: [{
        id_epreuve: 1, libelle: 'Exercices', type: 'Examen écrit', date: '2031-10-09', tentative: 1, etat: 'note',
        note: 8, bareme: 20, motif_absence: 'secret', id_etudiant: 9, rang: 'premier',
      }, {
        id_epreuve: 1, libelle: 'Exercices', type: 'Examen écrit', date: '2031-11-04', tentative: 2, etat: 'note',
        note: 12, bareme: 20, note_retenue: 10,
      }],
    }],
  }],
};

test('la vue par date reprend les filtres, la session et les dates inconnues en fin', async () => {
  planner.mockImplementation(async (chemin) => (
    chemin === '/calendrier/annees' ? ANNEES : { epreuves: EPREUVES, publications: [PUBLICATION], total: 4, page: 1, limite: 20 }
  ));
  await act(async () => { rendu = create(<EcranResultats />); });
  expect(rendu.root.findAll((n) => n.props.accessibilityLabel === 'Par date').length).toBeGreaterThan(0);
  await act(async () => { appuyer('Par date'); });
  expect(planner).toHaveBeenLastCalledWith('/evaluations/mes-epreuves?page=1&limite=20&annee=2&periode=9');
  const lus = textes();
  const place = (mot) => lus.findIndex((ligne) => String(ligne).includes(mot));
  expect(place('Session de rattrapage')).toBeGreaterThan(-1);
  expect(place('novembre')).toBeLessThan(place('Prototype'));
  expect(place('Prototype')).toBeLessThan(place('Présentation'));
  expect(place('Présentation')).toBeLessThan(place('Date indisponible'));
  expect(lus.join(' ')).toContain('12 / 20');
  expect(lus.join(' ')).toContain('Note retenue : 10 / 20');
  expect(lus.join(' ')).toContain('Absent');
  expect(lus.join(' ')).not.toContain('premier');
  expect(lus.join(' ')).not.toContain('secret');
  expect(lus.join(' ')).not.toContain('19,75');
  const ligne = rendu.root.findAll((n) => String(n.props.accessibilityLabel || '').includes('Exercices'))[0];
  await act(async () => { ligne.props.onPress(); });
  expect(mockRoute.push).toHaveBeenCalledWith({ pathname: '/etudes/resultat', params: { id: '4' } });
  expect(JSON.stringify(mockRoute.push.mock.calls.at(-1)[0].params)).not.toMatch(/note|rang|moyenne/);
});

test('le détail en unités montre module, matière et épreuves, pas le rang', async () => {
  mockRoute.params = { id: '4' };
  planner.mockResolvedValue(PUBLICATION_UNITES);
  await act(async () => { rendu = create(<EcranResultat />); });
  const lus = textes().join(' ');
  expect(lus).toContain('Module · Méthodes');
  expect(lus).toContain('Matière · Analyse');
  expect(lus).toContain('Épreuves');
  expect(lus).toContain('Validé');
  expect(lus).toContain('6 crédits sur 6');
  expect(lus).toContain('Session normale');
  expect(lus).toContain('Session de rattrapage');
  expect(lus).toContain('8 / 20');
  expect(lus).toContain('Note retenue : 10 / 20');
  expect(lus).not.toContain('Le détail des épreuves est indisponible pour ce semestre');
  expect(lus).not.toContain('premier');
  expect(lus).not.toContain('secret');
  expect(JSON.stringify(planner.mock.calls)).not.toMatch(/id_etudiant|rang/);
  const vue = vueDetail(PUBLICATION_UNITES);
  expect(vue.format).toBe('unites');
  expect(vue).not.toHaveProperty('rang');
  expect(vue).not.toHaveProperty('id_etudiant');
  expect(vue.unites[0]).not.toHaveProperty('rang');
  expect(vue.unites[0].matieres[0]).not.toHaveProperty('note');
  expect(vue.unites[0].matieres[0].epreuves[0]).not.toHaveProperty('motif_absence');
  expect(vue.unites[0].matieres[0].epreuves[0]).not.toHaveProperty('id_etudiant');
  expect(vue.unites[0].matieres[0].epreuves[0].note).toBe(8);
  expect(vueDetail(PUBLICATION).format).toBe('matieres');
  expect(vueDetail(PUBLICATION).unites).toEqual([]);
  expect(ordonnerEpreuves(EPREUVES).map((ligne) => ligne.libelle)).toEqual(['Exercices', 'Prototype', 'Présentation', 'Rattrapage sans jour']);
  expect(cheminEpreuves({ annee: 2, periode: 9 })).toBe('/evaluations/mes-epreuves?page=1&limite=20&annee=2&periode=9');
});

test('une publication historique reste une liste plate, avec la mention', async () => {
  mockRoute.params = { id: '4' };
  planner.mockResolvedValue(PUBLICATION);
  await act(async () => { rendu = create(<EcranResultat />); });
  const lus = textes().join(' ');
  expect(lus).toContain('Le détail des épreuves est indisponible pour ce semestre');
  expect(lus).toContain('Algorithmique');
  expect(lus).toContain('Module validé');
  expect(lus).not.toContain('Épreuves');
  expect(lus).not.toContain('19,75');
});

test('une réponse ancienne est ignorée et, hors réseau, aucun chiffre ne reste', async () => {
  let finAncien;
  let lectures = 0;
  planner.mockImplementation(async (chemin) => {
    if (chemin === '/calendrier/annees') return ANNEES;
    lectures += 1;
    if (lectures === 1) {
      return new Promise((resoudre) => {
        finAncien = () => resoudre({
          publications: [{ ...PUBLICATION, id_contexte: 1, moyenne_semestre: 1, decision: 'ajourne', lignes_modules: [] }],
          total: 1, page: 1, limite: 20,
        });
      });
    }
    if (lectures === 2) return { publications: [PUBLICATION], total: 1, page: 1, limite: 20 };
    return Promise.reject(new ErreurApi(0, 'coupé', 'RESEAU'));
  });
  await act(async () => { rendu = create(<EcranResultats />); });
  await act(async () => { appuyer('S1'); });
  await act(async () => { appuyer('Toute l’année'); });
  expect(textes().join(' ')).toContain('10,00 / 20');
  await act(async () => { finAncien(); });
  expect(textes().join(' ')).toContain('10,00 / 20');
  expect(textes().join(' ')).not.toContain('1,00');
  expect(textes().join(' ')).not.toContain('Ajourné');
  const { RefreshControl } = require('react-native');
  await act(async () => { rendu.root.findByType(RefreshControl).props.onRefresh(); });
  const lus = textes().join(' ');
  const etiquettes = rendu.root.findAll((n) => n.props.accessibilityLabel).map((n) => String(n.props.accessibilityLabel)).join(' ');
  const ecran = `${lus} ${etiquettes}`;
  expect(ecran).toContain('Pas de connexion. Vos notes s’afficheront dès votre retour en ligne.');
  expect(ecran).not.toContain('10,00 / 20');
  expect(ecran).not.toMatch(/moyenne/i);
  expect(ecran).not.toMatch(/crédit/i);
});

test('hors réseau, le détail affiché ne laisse aucun chiffre', async () => {
  mockRoute.params = { id: '4' };
  let lectures = 0;
  planner.mockImplementation(async () => {
    lectures += 1;
    if (lectures === 1) return PUBLICATION;
    return Promise.reject(new ErreurApi(0, 'coupé', 'RESEAU'));
  });
  await act(async () => { rendu = create(<EcranResultat />); });
  expect(textes().join(' ')).toContain('10,00 / 20');
  expect(textes().join(' ')).toContain('30 crédits');
  const { RefreshControl } = require('react-native');
  await act(async () => { rendu.root.findByType(RefreshControl).props.onRefresh(); });
  const lus = textes().join(' ');
  const etiquettes = rendu.root.findAll((n) => n.props.accessibilityLabel).map((n) => String(n.props.accessibilityLabel)).join(' ');
  const ecran = `${lus} ${etiquettes}`;
  expect(ecran).toContain('Pas de connexion. Vos notes s’afficheront dès votre retour en ligne.');
  expect(ecran).not.toContain('10,00 / 20');
  expect(ecran).not.toContain('12,00 / 20');
  expect(ecran).not.toMatch(/moyenne/i);
  expect(ecran).not.toMatch(/crédit/i);
});
