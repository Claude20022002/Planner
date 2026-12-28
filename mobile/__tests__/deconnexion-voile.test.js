// Rôle : déconnexion douce (chef, essai iPhone du 27 déc.) : confirmation, voile au moins 0,8 s, session fermée une seule fois, page quittée oubliée.
import React from 'react';
import { ActivityIndicator, Alert } from 'react-native';
import { act, create } from 'react-test-renderer';
import confirmer from '../src/ui/confirmer';

let mockChemin = '/compte';
const mockRouteur = { replace: jest.fn() };
jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
jest.mock('react-native-reanimated', () => ({ __esModule: true, default: { View: jest.requireActual('react-native').View }, useReducedMotion: () => true }));
jest.mock('react-i18next', () => ({ useTranslation: () => ({ t: (cle) => cle }) }));
jest.mock('expo-router', () => ({ usePathname: () => mockChemin, useRouter: () => mockRouteur, Redirect: () => null }));
jest.mock('../src/config', () => ({ origine: () => 'https://ecole-a.exemple.org' }));
jest.mock('../src/apercu/dossier', () => ({ definirTitulaire: jest.fn(), restaurerTitulaire: jest.fn(), viderApercu: jest.fn() }));
jest.mock('../src/documents/fichiers', () => ({ viderCopiesDocuments: jest.fn() }));
jest.mock('../src/compte/carriere', () => ({ oublierCarriere: jest.fn() }));
jest.mock('../src/compte/photo', () => ({ oublierPhotos: jest.fn() }));
jest.mock('../src/push', () => ({ desinscrireDesNotifications: jest.fn(async () => {}), inscrireSiAutorise: jest.fn(async () => {}) }));
jest.mock('../src/refus/phrase', () => ({ lireRefus: () => null }));
jest.mock('../src/api/client', () => ({
  ErreurApi: class extends Error {},
  chargerJetons: jest.fn(async () => ({ acces: 'a', renouvellement: 'r' })),
  definirJetons: jest.fn(async () => {}),
  definirSurSessionPerdue: () => {},
  jetonsCourants: () => ({ renouvellement: 'r' }),
  planner: jest.fn(async (chemin) => (chemin === '/auth/me' ? { user: { id_user: 7, role: 'etudiant' } } : {})),
}));

const { AuthProvider, DUREE_MIN_DEPART_MS, useAuth } = require('../src/auth/AuthContext');
const { GardeSession, prendreCheminGarde } = require('../src/auth/garde');
const VoileDeconnexion = require('../src/auth/VoileDeconnexion').default;
const { planner } = require('../src/api/client');

const vue = {};
const Sonde = () => { Object.assign(vue, useAuth()); return null; };
const avancer = (ms) => act(async () => { await jest.advanceTimersByTimeAsync(ms); });

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

test('le voile couvre le départ, tient 0,8 s, puis s’efface une fois la connexion posée dessous', async () => {
  let rendu;
  await act(async () => { rendu = create(<AuthProvider><Sonde /><GardeSession /><VoileDeconnexion /></AuthProvider>); });
  const voile = () => rendu.root.findAllByType(ActivityIndicator).length;
  expect([vue.etat, voile()]).toEqual(['connecte', 0]);

  await act(async () => { vue.deconnexion(); vue.deconnexion(); });
  expect([vue.etat, voile()]).toEqual(['connecte', 1]);
  await avancer(DUREE_MIN_DEPART_MS - 1);
  expect([vue.etat, voile()]).toEqual(['connecte', 1]);
  await avancer(1);
  expect([vue.etat, voile()]).toEqual(['deconnecte', 1]);
  // Deux touches rapides ne ferment la session qu'une fois ; la page quittée n'attend pas le compte suivant
  expect(planner.mock.calls.filter(([chemin]) => chemin === '/auth/logout')).toHaveLength(1);
  expect(prendreCheminGarde()).toBeNull();
  mockChemin = '/connexion';
  await avancer(1000);
  expect([vue.etat, voile()]).toEqual(['deconnecte', 0]);
  await act(async () => rendu.unmount());
});

test('Compte demande confirmation : annuler ne ferme rien', () => {
  const alerte = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  const surAction = jest.fn();
  confirmer({ titre: 'Se déconnecter ?', message: 'm', annuler: 'Annuler', action: 'Se déconnecter', surAction });
  const [annuler, partir] = alerte.mock.calls[0][2];
  expect(annuler).toEqual({ text: 'Annuler', style: 'cancel' });
  expect(surAction).not.toHaveBeenCalled();
  partir.onPress();
  expect(surAction).toHaveBeenCalledTimes(1);
  const compte = require('fs').readFileSync(require('path').join(__dirname, '../src/app/(onglets)/compte.jsx'), 'utf8');
  expect(compte).toContain('surAction: deconnexion');
  expect(compte).not.toContain('onPress={deconnexion}');
});
