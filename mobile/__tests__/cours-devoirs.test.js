// Rôle : lectures des devoirs dans « Mes cours » (MOB-24, lot D1) : interrupteur, tri, échéance par cours, copie gardée quand la lecture échoue, partie manquante dite, relecture au retour.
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
  oublierCache: jest.fn(async (cle) => mockMemoire.delete(cle)),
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
const { chargerAnnoncesCours } = require('../src/api/ficheCours');
const { lireCours, lireListe } = require('../src/cours/chargerCours');
const { direEcheance } = require('../src/cours/devoirsCours');
const { textesCours } = require('../src/cours/textes');
const { useAFaire } = require('../src/cours/useAFaire');
const { useEspaceCours, useListeCours } = require('../src/cours/useCours');

const COURS = { id_cours: 2, code_cours: 'B', nom_cours: 'Module B', classes: [{ id_groupe: 4, nom_groupe: 'Promotion' }] };
const devoir = (id, date_limite, extra) => ({ id, titre: `Devoir ${id}`, type: 'fichier', consignes: 'Longue consigne', id_cours: 2, date_limite, rendu: false, ...extra });
const DEVOIRS = [devoir(1, '2099-01-20T10:00:00Z'), devoir(2, '2020-12-01T10:00:00Z', { rendu: true }), devoir(3, '2099-01-04T10:00:00Z'), devoir(4, '2020-12-10T10:00:00Z', { rendu: true }), devoir(5, '2099-01-01T10:00:00Z', { id_cours: 9 })];

beforeEach(() => {
  mockMemoire.clear();
  jest.clearAllMocks();
  mockDrapeaux.DEVOIRS_FICHIER_ACTIFS = true;
  chargerDevoirsFichier.mockResolvedValue(DEVOIRS);
});

// Les dates des devoirs sont en 2099 et en 2020 : le test ne dépend pas du jour où il tourne
test('un cours a ses devoirs seulement : à rendre par date, puis les rendus, le dernier en tête ; sans la consigne', async () => {
  const { devoirs, partiel } = await lireCours(COURS);
  expect(devoirs.map((d) => d.id)).toEqual([3, 1, 4, 2]);
  expect(partiel).toBe(false);
  expect(JSON.stringify([...mockMemoire.values()])).not.toMatch(/consigne/);
});

test('la liste porte les devoirs de tous les cours ; la prochaine échéance va au bon cours', async () => {
  const { aFaire } = await lireListe();
  expect(aFaire).toMatchObject({ actif: true, echec: false });
  expect(aFaire.devoirs).toHaveLength(5);
  const tx = textesCours('fr').aRendre;
  expect(direEcheance(aFaire.devoirs, 2, tx, 'fr')).toBe('À rendre le 4 janv.');
  expect(direEcheance(aFaire.devoirs, 3, tx, 'fr')).toBe('');
});

test('lecture des devoirs en échec : la copie reste, le cours s\'affiche et dit qu\'une partie manque', async () => {
  await lireListe();
  chargerDevoirsFichier.mockRejectedValue(new Error('coupure'));
  expect((await lireListe()).aFaire).toMatchObject({ actif: true, echec: true, devoirs: expect.any(Array) });
  const lu = await lireCours(COURS);
  expect(lu).toMatchObject({ horsLigne: false, partiel: true });
  expect(lu.devoirs.map((d) => d.id)).toEqual([3, 1, 4, 2]);
});

test('jamais lus et en échec : `devoirs` est nul, pas une liste vide qui dirait « aucun devoir »', async () => {
  chargerDevoirsFichier.mockRejectedValue(new Error('coupure'));
  expect((await lireListe()).aFaire).toMatchObject({ actif: true, echec: true, devoirs: null });
});

test('interrupteur éteint sur le téléphone, ou fermé par l\'école : aucun devoir, aucun message, la copie s\'efface', async () => {
  await lireListe();
  chargerDevoirsFichier.mockRejectedValue(Object.assign(new Error('fermé'), { statut: 503 }));
  expect((await lireListe()).aFaire).toMatchObject({ actif: false, devoirs: [] });
  expect(await lireCours(COURS)).toMatchObject({ devoirs: [], partiel: false });
  expect(mockMemoire.has('cours.devoirs')).toBe(false);
  chargerDevoirsFichier.mockClear();
  mockDrapeaux.DEVOIRS_FICHIER_ACTIFS = false;
  expect((await lireCours(COURS)).devoirs).toEqual([]);
  expect((await lireListe()).aFaire.actif).toBe(false);
  expect(chargerDevoirsFichier).not.toHaveBeenCalled();
});

test('annonces en échec : celles de la copie, et « partiel » ; fermées par l\'école : rien, sans message', async () => {
  chargerAnnoncesCours.mockResolvedValueOnce({ annonces: [{ id: 9 }] });
  await lireCours(COURS);
  chargerAnnoncesCours.mockRejectedValueOnce(Object.assign(new Error('panne'), { statut: 500 }));
  expect(await lireCours(COURS)).toMatchObject({ annonces: [{ id: 9 }], partiel: true });
  chargerAnnoncesCours.mockRejectedValueOnce(Object.assign(new Error('fermé'), { statut: 503 }));
  expect(await lireCours(COURS)).toMatchObject({ annonces: [], partiel: false });
});

test.each([['la page du cours', () => useEspaceCours(COURS)], ['la liste', () => useListeCours()], ['« À faire »', () => useAFaire()]])('%s se relit au retour, pas deux fois à l\'ouverture', async (_, useEtat) => {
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
