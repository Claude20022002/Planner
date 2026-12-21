// Rôle : envoi automatique des lots scellés (MOB-08) : démarrage avec session valide, retour au premier plan, retour du réseau, sans doublon ni échec non géré.
import React from 'react';
import { AppState } from 'react-native';
import { act, create } from 'react-test-renderer';

const mockFile = { synchroniser: jest.fn() };
const mockReseau = { ecouteurs: [], retires: 0 };
let auth = { etat: 'connecte', compte: 7 };

jest.mock('../src/appel/horsLigne/file', () => mockFile);
jest.doMock('../src/auth/AuthContext', () => ({ useAuth: () => auth }));
jest.mock('expo-network', () => ({
  addNetworkStateListener: jest.fn((ecouteur) => {
    mockReseau.ecouteurs.push(ecouteur);
    return { remove: jest.fn(() => { mockReseau.retires += 1; }) };
  }),
}));

const useEnvoiAutomatique = require('../src/appel/horsLigne/useEnvoiAutomatique').default;
const Sonde = () => {
  useEnvoiAutomatique();
  return null;
};

let arretApp;
let ecouteurApp;
const monter = async () => {
  let rendu;
  await act(async () => {
    rendu = create(<Sonde />);
  });
  await act(async () => {});
  return rendu;
};
const vider = async () => {
  await act(async () => {});
};

beforeEach(() => {
  jest.clearAllMocks();
  auth = { etat: 'connecte', compte: 7 };
  mockReseau.ecouteurs = [];
  mockReseau.retires = 0;
  mockFile.synchroniser.mockResolvedValue([]);
  ecouteurApp = null;
  arretApp = { remove: jest.fn() };
  jest.spyOn(AppState, 'addEventListener').mockImplementation((type, ecouteur) => {
    if (type === 'change') ecouteurApp = ecouteur;
    return arretApp;
  });
});

afterEach(() => {
  jest.restoreAllMocks();
});

test('au démarrage avec une session valide, la file part une fois avec le compte', async () => {
  await monter();
  expect(mockFile.synchroniser).toHaveBeenCalledTimes(1);
  expect(mockFile.synchroniser).toHaveBeenCalledWith(7);
});

test.each([
  ['déconnecté', { etat: 'deconnecte', compte: null }],
  ['en chargement', { etat: 'chargement', compte: null }],
  ['mot de passe à changer', { etat: 'motDePasseAChanger', compte: 7 }],
  ['sans compte', { etat: 'connecte', compte: null }],
])('session non valide (%s) : rien ne part', async (_nom, valeur) => {
  auth = valeur;
  await monter();
  expect(mockFile.synchroniser).not.toHaveBeenCalled();
  expect(mockReseau.ecouteurs).toHaveLength(0);
});

test('au retour au premier plan, la file repart ; une autre phase ne déclenche rien', async () => {
  await monter();
  mockFile.synchroniser.mockClear();
  await act(async () => { ecouteurApp('background'); });
  await vider();
  expect(mockFile.synchroniser).not.toHaveBeenCalled();
  await act(async () => { ecouteurApp('active'); });
  await vider();
  expect(mockFile.synchroniser).toHaveBeenCalledWith(7);
});

test('au retour du réseau, la file repart ; une coupure ne déclenche rien', async () => {
  await monter();
  mockFile.synchroniser.mockClear();
  const ecouteur = mockReseau.ecouteurs[0];
  await act(async () => { ecouteur({ isConnected: false }); });
  await vider();
  expect(mockFile.synchroniser).not.toHaveBeenCalled();
  await act(async () => { ecouteur({ isConnected: true, isInternetReachable: true }); });
  await vider();
  expect(mockFile.synchroniser).toHaveBeenCalledWith(7);
});

test('réseau présent sans Internet : la coupure est encore là, le retour déclenche', async () => {
  await monter();
  mockFile.synchroniser.mockClear();
  const ecouteur = mockReseau.ecouteurs[0];
  await act(async () => { ecouteur({ isConnected: true, isInternetReachable: false }); });
  await vider();
  expect(mockFile.synchroniser).not.toHaveBeenCalled();
  await act(async () => { ecouteur({ isConnected: true, isInternetReachable: true }); });
  await vider();
  expect(mockFile.synchroniser).toHaveBeenCalledTimes(1);
});

test('un envoi en cours n’est pas doublé ; une demande pendant ce temps repart une fois à la fin', async () => {
  let finir;
  mockFile.synchroniser.mockImplementationOnce(() => new Promise((resoudre) => { finir = resoudre; }));
  await monter();
  expect(mockFile.synchroniser).toHaveBeenCalledTimes(1);
  await act(async () => { ecouteurApp('active'); });
  await vider();
  expect(mockFile.synchroniser).toHaveBeenCalledTimes(1);
  await act(async () => {
    finir([]);
    await Promise.resolve();
  });
  await vider();
  expect(mockFile.synchroniser).toHaveBeenCalledTimes(2);
});

test('un échec de la file est avalé et le retour au premier plan réessaie', async () => {
  mockFile.synchroniser.mockRejectedValueOnce(new Error('coffre'));
  await monter();
  expect(mockFile.synchroniser).toHaveBeenCalledTimes(1);
  await act(async () => { ecouteurApp('active'); });
  await vider();
  expect(mockFile.synchroniser).toHaveBeenCalledTimes(2);
});

test('au démontage, les écouteurs du premier plan et du réseau sont retirés', async () => {
  const rendu = await monter();
  expect(ecouteurApp).toBeInstanceOf(Function);
  expect(mockReseau.ecouteurs).toHaveLength(1);
  await act(async () => { rendu.unmount(); });
  expect(arretApp.remove).toHaveBeenCalledTimes(1);
  expect(mockReseau.retires).toBe(1);
});
