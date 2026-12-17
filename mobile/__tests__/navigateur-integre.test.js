// Rôle : le navigateur intégré s'ouvre dans la tâche de Planner (createTask: false) ; le fermer ramène à Planner, pas à l'accueil d'Expo Go (régression du 13 déc.).
/* global expect, jest, test */
import * as WebBrowser from 'expo-web-browser';
import { ouvrirAdresse } from '../src/espaces/ouvrir';

jest.mock('expo-web-browser', () => ({ openBrowserAsync: jest.fn(() => Promise.resolve({ type: 'dismiss' })) }));
jest.mock('../src/api/client', () => ({ planner: jest.fn() }));
jest.mock('../src/config', () => ({ origine: () => 'https://planner.exemple' }));

const COULEURS = { cadre: '#222', surCadre: '#fff' };

test('régression : le navigateur ne crée pas de tâche Android à part', async () => {
  await ouvrirAdresse('https://forms.exemple/candidature', COULEURS);
  expect(WebBrowser.openBrowserAsync).toHaveBeenCalledWith('https://forms.exemple/candidature', expect.objectContaining({ createTask: false, toolbarColor: '#222', controlsColor: '#fff' }));
});

test('une adresse hors http(s) n\'ouvre rien', async () => {
  WebBrowser.openBrowserAsync.mockClear();
  await ouvrirAdresse('javascript:alert(1)', COULEURS);
  expect(WebBrowser.openBrowserAsync).not.toHaveBeenCalled();
});
