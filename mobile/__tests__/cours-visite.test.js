// Rôle : lectures de MOB-24, lot A : « Nouveau » compare à ma visite d'avant, pas à celle que la page vient de poser ; une page ouverte depuis le cours lit la copie, sans réseau.
import React from 'react';
import { act, create } from 'react-test-renderer';

let mockVus = {};
const mockCharger = {
  lireCours: jest.fn(), lireCoursEnCache: jest.fn(async () => null), lireSondages: jest.fn(async () => []),
  lireVus: jest.fn(async () => mockVus), marquerVu: jest.fn(async (id) => { mockVus = { ...mockVus, [id]: 'maintenant' }; }),
  lireListe: jest.fn(), lireListeEnCache: jest.fn(async () => null), lireNouveautes: jest.fn(), lireEspacesEnCache: jest.fn(async () => []),
};
jest.mock('../src/cours/chargerCours', () => mockCharger);
jest.mock('expo-router', () => ({ useFocusEffect: (effet) => jest.requireActual('react').useEffect(effet, [effet]) }));
global.IS_REACT_ACT_ENVIRONMENT = true;
const { useCopieCours, useEspaceCours, useListeCours } = require('../src/cours/useCours');

const COURS = { id_cours: 2 };
const LU = { espaces: [], documents: [], horsLigne: false };
let rendu;
const suivre = async (hook, ...args) => {
  const vu = {};
  const Sonde = () => {
    const etat = hook(...args);
    React.useEffect(() => { Object.assign(vu, etat); });
    return null;
  };
  await act(async () => { rendu = create(<Sonde />); });
  return vu;
};
beforeEach(() => {
  jest.clearAllMocks();
  mockVus = { 2: '2026-12-20T10:00:00Z' };
});
afterEach(() => act(() => rendu.unmount()));

test('la page garde la date de ma visite d\'avant, même après un rechargement', async () => {
  mockCharger.lireCours.mockResolvedValue(LU);
  const vu = await suivre(useEspaceCours, COURS);
  expect(mockCharger.marquerVu).toHaveBeenCalledWith(2);
  expect(vu.vuLe).toBe('2026-12-20T10:00:00Z');
  await act(async () => vu.tirer());
  expect(vu.vuLe).toBe('2026-12-20T10:00:00Z');
});

test('une page ouverte depuis le cours lit la copie sans réseau, et sans marquer de visite', async () => {
  mockCharger.lireCoursEnCache.mockResolvedValueOnce(LU);
  const vu = await suivre(useCopieCours, COURS);
  expect(vu.donnees).toBe(LU);
  expect(vu.etat.chargement).toBe(false);
  expect(mockCharger.lireCours).not.toHaveBeenCalled();
  expect(mockCharger.marquerVu).not.toHaveBeenCalled();
});

test('sans copie, elle lit le serveur ; un échec se dit, et « Réessayer » relance', async () => {
  mockCharger.lireCours.mockRejectedValueOnce(new Error('panne')).mockResolvedValueOnce(LU);
  const vu = await suivre(useCopieCours, COURS);
  expect(vu.etat.erreur).toBe(true);
  await act(async () => vu.recharger());
  expect(vu).toMatchObject({ donnees: LU, etat: { erreur: false, chargement: false } });
});

test('la liste compte les supports arrivés depuis ma dernière visite, cours par cours', async () => {
  const espaces = [{ classe: { nom_groupe: 'P' }, sections: [{ id_section: 1, titre: 'S', supports: [{ createdAt: '2026-12-10T10:00:00Z' }, { createdAt: '2026-12-22T10:00:00Z' }] }] }];
  mockCharger.lireListe.mockResolvedValue({ cours: [COURS], horsLigne: false });
  mockCharger.lireNouveautes.mockImplementation(async (_, __, surEspaces) => { surEspaces(2, espaces); return { 2: '2026-12-22T10:00:00Z' }; });
  const vu = await suivre(useListeCours);
  expect(vu.supportsNouveaux).toEqual({ 2: 1 });
  expect([...vu.nouveaux]).toEqual([2]);
});
