// Rôle : vérifier les profils de recette MOB-19 et la coupure d'inscription au push.
import { afterEach, beforeEach, expect, jest, test } from '@jest/globals';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { Platform } from 'react-native';
import { Notifications } from '../src/notifications';
import { planner } from '../src/api/client';
import { effacerPushToken, enregistrerPushToken, lirePushToken } from '../src/auth/stockage';
import { expo as config } from '../app.json';
import { build } from '../eas.json';

jest.mock('expo-constants', () => ({ expoConfig: { extra: { eas: { projectId: 'projet-fictif' } } } }));
jest.mock('expo-device', () => ({ isDevice: true }));
jest.mock('../src/notifications', () => ({
  pushDisponible: true,
  Notifications: {
    AndroidImportance: { HIGH: 4 },
    setNotificationChannelAsync: jest.fn(),
    getPermissionsAsync: jest.fn(async () => ({ status: 'undetermined' })),
    requestPermissionsAsync: jest.fn(async () => ({ status: 'granted' })),
    getExpoPushTokenAsync: jest.fn(async () => ({ data: 'jeton-fictif' })),
    setNotificationHandler: jest.fn(),
    setBadgeCountAsync: jest.fn(),
  },
}));
jest.mock('../src/api/client', () => ({ planner: jest.fn(async () => {}) }));
jest.mock('../src/auth/stockage', () => ({
  lirePushToken: jest.fn(async () => 'ancien-jeton-fictif'),
  effacerPushToken: jest.fn(async () => {}),
  enregistrerPushToken: jest.fn(async () => {}),
}));

beforeEach(() => jest.clearAllMocks());
afterEach(() => jest.restoreAllMocks());

function chargerPush(valeur) {
  jest.replaceProperty(process, 'env', { ...process.env, EXPO_PUBLIC_NOTIFICATIONS_PUSH: valeur });
  let push;
  jest.isolateModules(() => { push = require('../src/push'); });
  return push;
}

// La configuration Expo s'exécute dans Node, en dehors du bundle Metro.
function lireConfigExpo(env) {
  const json = execFileSync(process.execPath, [
    '-p', "JSON.stringify(require('./app.config.js')({ config: require('./app.json').expo }))",
  ], {
    cwd: path.resolve(__dirname, '..'),
    encoding: 'utf8',
    env: { ...process.env, EXPO_PUBLIC_NOTIFICATIONS_PUSH: undefined, ...env },
  });
  return JSON.parse(json);
}

test.each(['0', '1'])('push à %s : une alerte du téléphone se montre et sonne, application ouverte', async (valeur) => {
  chargerPush(valeur);
  const { handleNotification } = Notifications.setNotificationHandler.mock.calls[0][0];
  expect(await handleNotification()).toMatchObject({ shouldShowBanner: true, shouldPlaySound: true });
});

test('pendant le cours, « Des étudiants sont perdus » se montre sans sonner (COU-20)', async () => {
  const push = chargerPush('1');
  const { handleNotification } = Notifications.setNotificationHandler.mock.calls[0][0];
  const recue = (lien) => ({ request: { content: { data: { lien } } } });
  expect(await handleNotification(recue('/mes-classes/31/42?perdu=7'))).toMatchObject({ shouldShowBanner: true, shouldPlaySound: false });
  expect(await handleNotification(recue('/annonces/7'))).toMatchObject({ shouldPlaySound: true });
  jest.replaceProperty(Platform, 'OS', 'android');
  await push.inscrireAuxNotifications();
  expect(Notifications.setNotificationChannelAsync).toHaveBeenCalledWith('cours', expect.objectContaining({ sound: null, enableVibrate: false }));
});

test.each([
  ['Android production', build.production.env],
  ['iPhone development', build.development.ios.env],
])('%s bloque les permissions push natives', (_nom, env) => {
  const resultat = lireConfigExpo(env);
  expect(resultat.android.permissions).not.toContain('POST_NOTIFICATIONS');
  expect(resultat.android.blockedPermissions).toContain('android.permission.POST_NOTIFICATIONS');
  expect(resultat.android.blockedPermissions).toEqual(expect.arrayContaining(config.android.blockedPermissions));
  expect(resultat.plugins).toContainEqual(['expo-notifications', expect.objectContaining({ enableRemoteNotifications: false })]);
  expect(resultat.plugins).toContainEqual(config.plugins.find((plugin) => plugin[0] === 'expo-splash-screen'));
  expect(resultat.ios.bundleIdentifier).toBe(config.ios.bundleIdentifier);
});

test('les profils gardent leurs formats et le client iOS cible un appareil physique', () => {
  expect(build.development).toMatchObject({
    developmentClient: true,
    distribution: 'internal',
    ios: { simulator: false },
    android: { buildType: 'apk' },
  });
  expect(build.production).toMatchObject({
    autoIncrement: true,
    environment: 'production',
    android: { buildType: 'app-bundle' },
  });
  expect(build.production.env).not.toHaveProperty('EXPO_PUBLIC_API_URL');
  expect(lireConfigExpo()).toEqual(config);
});

test('même avec un projet EAS, le lot ne demande aucune permission et n’inscrit aucun jeton', async () => {
  const push = chargerPush('0');
  expect(push.pushActive).toBe(false);
  await expect(push.inscrireAuxNotifications()).resolves.toBeNull();
  await expect(push.inscrireSiAutorise()).resolves.toBeNull();
  await expect(push.etatAutorisation()).resolves.toBeNull();
  await expect(push.notificationsActives()).resolves.toBe(false);
  await push.poserNombreIcone(2);
  for (const appel of [
    Notifications.getPermissionsAsync, Notifications.setNotificationChannelAsync,
    Notifications.requestPermissionsAsync, Notifications.getExpoPushTokenAsync,
    // setNotificationHandler n'y est plus (MOB-30) : il montre l'alerte locale du minuteur, sans permission ni jeton
    Notifications.setBadgeCountAsync,
    planner, lirePushToken, enregistrerPushToken,
  ]) expect(appel).not.toHaveBeenCalled();
});

test('la déconnexion peut retirer un ancien jeton chez Planner dans le lot', async () => {
  const push = chargerPush('0');
  await push.desinscrireDesNotifications();
  expect(planner).toHaveBeenCalledWith('/push-tokens/ancien-jeton-fictif', { method: 'DELETE' });
  expect(effacerPushToken).toHaveBeenCalledTimes(1);
  expect(Notifications.getExpoPushTokenAsync).not.toHaveBeenCalled();
});

test('les autres profils conservent l’inscription volontaire', async () => {
  const push = chargerPush(undefined);
  expect(push.pushActive).toBe(true);
  await expect(push.inscrireAuxNotifications()).resolves.toBe('jeton-fictif');
  expect(Notifications.requestPermissionsAsync).toHaveBeenCalledTimes(1);
  expect(Notifications.getExpoPushTokenAsync).toHaveBeenCalledWith({ projectId: 'projet-fictif' });
  expect(planner).toHaveBeenCalledWith('/push-tokens', {
    method: 'POST',
    body: { token: 'jeton-fictif', plateforme: Platform.OS === 'ios' ? 'ios' : 'android' },
  });
  expect(enregistrerPushToken).toHaveBeenCalledWith('jeton-fictif');
});
