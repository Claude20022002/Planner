// Rôle : une notification touchée ouvre son écran une seule fois : application fermée, ouverte, ou sans session (le toucher attend la connexion). Données fictives.
import React from 'react';
import { act, create } from 'react-test-renderer';

const mockPush = jest.fn();
const mockRouteur = { push: mockPush };
let mockDepart = null;
let mockEcoute = null;
let mockRole = 'enseignant';
jest.mock('expo-router', () => ({ useRouter: () => mockRouteur }));
jest.mock('../src/auth/roleGarde', () => ({ lireRoleGarde: async () => mockRole }));
jest.mock('../src/notifications', () => ({
  Notifications: {
    getLastNotificationResponse: () => mockDepart,
    clearLastNotificationResponse: () => { mockDepart = null; },
    addNotificationResponseReceivedListener: (suite) => { mockEcoute = suite; return { remove: () => { mockEcoute = null; } }; },
  },
}));
global.IS_REACT_ACT_ENVIRONMENT = true;

const touchee = (identifier, lien, date = 1) => ({ notification: { date, request: { identifier, content: { data: { lien } } } } });
let rendu;
const monter = async (connecte) => {
  const useNotificationTouchee = require('../src/alertes/useNotificationTouchee').default;
  const Hote = ({ oui }) => { useNotificationTouchee(oui); return null; };
  await act(async () => { rendu = create(<Hote oui={connecte} />); });
  return (oui) => act(async () => { rendu.update(<Hote oui={oui} />); });
};

beforeEach(() => { mockPush.mockClear(); mockDepart = null; mockRole = 'enseignant'; });
afterEach(async () => { await act(async () => { rendu.unmount(); }); });

test('application fermée : le toucher qui la lance ouvre l’écran, une fois, même reçu deux fois', async () => {
  const depart = touchee('a', '/demandes-report?demande=4');
  mockDepart = depart;
  await monter(true);
  expect(mockPush.mock.calls).toEqual([['/service?partie=reports']]);
  await act(async () => { mockEcoute(depart); });
  expect(mockPush).toHaveBeenCalledTimes(1);
  expect(mockDepart).toBeNull();
});

test('sans session, rien ne s’ouvre ; après la connexion, le rôle du compte choisit l’écran', async () => {
  mockDepart = touchee('b', '/mes-examens');
  const changer = await monter(false);
  expect(mockPush).not.toHaveBeenCalled();
  mockRole = 'etudiant';
  await changer(true);
  expect(mockPush.mock.calls).toEqual([['/etudes/examens']]);
});

test('application ouverte : chaque nouveau toucher compte, même avec le même identifiant', async () => {
  await monter(true);
  expect(mockPush).not.toHaveBeenCalled();
  await act(async () => { mockEcoute(touchee('minuteur', '/outils/minuteur', 10)); });
  await act(async () => { mockEcoute(touchee('minuteur', '/outils/minuteur', 20)); });
  expect(mockPush.mock.calls).toEqual([['/outils/minuteur'], ['/outils/minuteur']]);
});
