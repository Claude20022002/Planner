// Rôle : lectures des devoirs dans « Mes cours » (MOB-24, lot D1) : interrupteur, tri, échéance par cours, copie gardée quand la lecture échoue, relecture au retour.
import React from 'react';
import { act, create } from 'react-test-renderer';

const mockMemoire = new Map();
const mockDrapeaux = { DEVOIRS_FICHIER_ACTIFS: true };
let mockFocus = null;
jest.mock('../../shared/fonctions.js', () => ({ get DEVOIRS_FICHIER_ACTIFS() { return mockDrapeaux.DEVOIRS_FICHIER_ACTIFS; } }));
jest.mock('expo-router', () => ({ useFocusEffect: (effet) => { mockFocus = effet; jest.requireActual('react').useEffect(effet, [effet]); } }));
jest.mock('../src/cache', () => ({
  lireCache: jest.fn(async (cle) => mockMemoire.get(cle) ?? null),
  ecrireCache: jest.fn(async (cle, donnees, le = new Date()) => mockMemoire.set(cle, { donnees, le: le.toISOString() })),
}));
jest.mock('../src/api/client', () => ({ ErreurApi: class extends Error {} }));
jest.mock('../src/api/donnees', () => ({
  chargerMesCours: jest.fn(async () => [{ id_cours: 2, code_cours: 'B', nom_cours: 'Module B', id_groupe: 4, nom_groupe: 'Promotion' }, { id_cours: 3, code_cours: 'C', nom_cours: 'Module C', id_groupe: 4, nom_groupe: 'Promotion' }]),
  chargerEspaceCours: jest.fn(async () => ({ classe: {}, sections: [] })),
  chargerSondages: jest.fn(async () => null),
  chargerSeances: jest.fn(async () => ({ seances: [] })),
  chargerDevoirsFichier: jest.fn(),
}));
jest.mock('../src/api/ficheCours', () => ({ chargerEnseignantsCours: jest.fn(async () => []), chargerAnnoncesCours: jest.fn(async () => ({ annonces: [] })) }));
jest.mock('../src/projets/api', () => ({ chargerProjets: jest.fn(async () => ({ projets: [] })) }));

const { chargerDevoirsFichier } = require('../src/api/donnees');
const { lireCours, lireListe } = require('../src/cours/chargerCours');
const { useEspaceCours, useListeCours } = require('../src/cours/useCours');

const COURS = { id_cours: 2, code_cours: 'B', nom_cours: 'Module B', classes: [{ id_groupe: 4, nom_groupe: 'Promotion' }] };
const devoir = (id, date_limite, extra) => ({ id, titre: `Devoir ${id}`, type: 'fichier', consignes: 'Longue consigne', id_cours: 2, date_limite, rendu: false, ...extra });
const DEVOIRS = [devoir(1, '2027-01-20T10:00:00Z'), devoir(2, '2026-12-01T10:00:00Z', { rendu: true }), devoir(3, '2027-01-04T10:00:00Z'), devoir(4, '2026-12-10T10:00:00Z', { rendu: true }), devoir(5, '2027-01-01T10:00:00Z', { id_cours: 9 })];

beforeEach(() => {
  mockMemoire.clear();
  jest.clearAllMocks();
  mockDrapeaux.DEVOIRS_FICHIER_ACTIFS = true;
  chargerDevoirsFichier.mockResolvedValue(DEVOIRS);
});

test('un cours a ses devoirs seulement : à rendre par date, puis les rendus, le dernier en tête', async () => {
  const { devoirs } = await lireCours(COURS);
  expect(devoirs.map((d) => d.id)).toEqual([3, 1, 4, 2]);
  expect(JSON.stringify(devoirs)).not.toMatch(/consignes/);
});

test('la liste porte les échéances des devoirs à rendre, sur le bon cours', async () => {
  const [b, c] = (await lireListe()).cours;
  expect(b.echeances).toEqual(['2027-01-04T10:00:00Z', '2027-01-20T10:00:00Z']);
  expect(c).not.toHaveProperty('echeances');
});

test('lecture des devoirs en échec : ceux de la copie restent, le reste du cours s\'affiche', async () => {
  await lireListe();
  await lireCours(COURS);
  chargerDevoirsFichier.mockRejectedValue(new Error('coupure'));
  expect((await lireListe()).cours[0].echeances).toHaveLength(2);
  expect(await lireCours(COURS)).toMatchObject({ horsLigne: false, devoirs: [{ id: 3 }, { id: 1 }, { id: 4 }, { id: 2 }] });
});

test('interrupteur éteint : aucune lecture, aucun devoir', async () => {
  mockDrapeaux.DEVOIRS_FICHIER_ACTIFS = false;
  expect((await lireCours(COURS)).devoirs).toEqual([]);
  expect((await lireListe()).cours[0]).not.toHaveProperty('echeances');
  expect(chargerDevoirsFichier).not.toHaveBeenCalled();
});

test.each([['la page du cours', () => useEspaceCours(COURS)], ['la liste', () => useListeCours()]])('%s se relit au retour, pas deux fois à l\'ouverture', async (_, useEtat) => {
  global.IS_REACT_ACT_ENVIRONMENT = true;
  function Sonde() {
    useEtat();
    return null;
  }
  let rendu;
  await act(async () => { rendu = create(React.createElement(Sonde)); });
  expect(chargerDevoirsFichier).toHaveBeenCalledTimes(1);
  await act(async () => { mockFocus(); });
  expect(chargerDevoirsFichier).toHaveBeenCalledTimes(2);
  act(() => rendu.unmount());
});
