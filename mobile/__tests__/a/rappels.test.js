/**
 * Rappel avant chaque cours (A27 du plan mob-version-a.md ; réponses de Whissy du 12 déc.) : règle
 * (délai, 7 jours, séances sans cours écartées, plafond d'iOS), contenu du rappel, et
 * programmation sur le téléphone (seuls les rappels de A sont annulés ; éteint, rien n'est lu ;
 * sans réseau, rien ne change). Données fictives.
 */
jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
jest.mock('../../src/api/donnees', () => ({ chargerSeances: jest.fn() }));
jest.mock('../../src/notifications', () => ({
  Notifications: {
    getPermissionsAsync: jest.fn(async () => ({ status: 'granted' })),
    requestPermissionsAsync: jest.fn(async () => ({ status: 'granted' })),
    getAllScheduledNotificationsAsync: jest.fn(async () => [{ identifier: 'a-rappel-1' }, { identifier: 'autre' }]),
    cancelScheduledNotificationAsync: jest.fn(async () => {}),
    scheduleNotificationAsync: jest.fn(async () => {}),
    setNotificationChannelAsync: jest.fn(async () => {}),
    AndroidImportance: { DEFAULT: 3 },
    SchedulableTriggerInputTypes: { DATE: 'date' },
  },
}));

import AsyncStorage from '@react-native-async-storage/async-storage';
import { chargerSeances } from '../../src/api/donnees';
import { Notifications } from '../../src/notifications';
import { HORIZON_JOURS, RAPPELS_MAX, contenuRappel, rappelsAProgrammer, reglageValide } from '../../src/a/rappels';
import { actualiserRappels, ecrireReglageRappel } from '../../src/a/rappelsTelephone';

const maintenant = new Date(2026, 11, 14, 8, 0);
const seance = (id, jour, heure, autres = {}) => ({ id, course: 'Algèbre 1', room: 'G-S01', start: new Date(2026, 11, jour, heure, 0), status: 'planifie', ...autres });
const t = (cle, v = {}) => `${cle}${Object.keys(v).length ? JSON.stringify(v) : ''}`;

describe('règle', () => {
  test('le réglage lu est ramené à des valeurs connues : éteint, 10 min, examens éteints', () => {
    expect(reglageValide(null)).toEqual({ actif: false, delai: 10, examens: false });
    expect(reglageValide({ actif: true, delai: 7 })).toEqual({ actif: true, delai: 10, examens: false });
    expect(reglageValide({ actif: true, delai: 15, examens: 'oui' })).toEqual({ actif: true, delai: 15, examens: false });
    expect(reglageValide({ examens: true })).toEqual({ actif: false, delai: 10, examens: true });
  });

  test('délai avant le début, 7 jours, sans séance annulée, à reprogrammer ou déjà proche', () => {
    const seances = [
      seance(1, 14, 9),
      seance(2, 14, 8), // commence maintenant : rappel passé
      seance(3, 15, 9, { status: 'annule' }),
      seance(4, 16, 9, { status: 'a_reprogrammer' }),
      seance(5, 14 + HORIZON_JOURS + 1, 9), // au-delà de 7 jours
      seance(6, 15, 8, { status: 'deplace' }),
    ];
    const rappels = rappelsAProgrammer(seances, { delai: 10, maintenant });
    expect(rappels.map((r) => r.identifiant)).toEqual(['a-rappel-1', 'a-rappel-6']);
    expect(rappels[0].date).toEqual(new Date(2026, 11, 14, 8, 50));
  });

  test('au plus RAPPELS_MAX rappels, les plus proches', () => {
    const seances = Array.from({ length: 80 }, (_, i) => seance(i + 1, 15, 9, { start: new Date(2026, 11, 15, 9, i) }));
    const rappels = rappelsAProgrammer(seances, { delai: 5, maintenant });
    expect(rappels).toHaveLength(RAPPELS_MAX);
    expect(rappels[0].identifiant).toBe('a-rappel-1');
  });

  test('contenu : le cours, le délai et le lieu ; le lien ouvre le jour dans Maintenant', () => {
    const [r] = rappelsAProgrammer([seance(1, 14, 9)], { delai: 10, maintenant });
    const contenu = contenuRappel(t, r, 10);
    expect(contenu.title).toBe('Algèbre 1');
    expect(contenu.body).toContain('a.rappel.dans{"minutes":10}');
    expect(contenu.body).toContain('a.seance.salle');
    expect(contenu.data).toEqual({ lien: '/emploi-du-temps?date=2026-12-14' });
  });
});

describe('programmation sur le téléphone', () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    await AsyncStorage.clear();
  });

  test('éteint (par défaut) : rien n’est lu, seuls les rappels de A sont annulés', async () => {
    expect(await actualiserRappels(t, maintenant)).toBe(0);
    expect(chargerSeances).not.toHaveBeenCalled();
    expect(Notifications.cancelScheduledNotificationAsync).toHaveBeenCalledTimes(1);
    expect(Notifications.cancelScheduledNotificationAsync).toHaveBeenCalledWith('a-rappel-1');
  });

  test('allumé : les séances des 7 jours sont lues et chaque rappel programmé à sa date', async () => {
    const { Platform } = require('react-native');
    const os = Platform.OS;
    Platform.OS = 'android';
    await ecrireReglageRappel({ actif: true, delai: 15 });
    chargerSeances.mockResolvedValue({ seances: [seance(1, 14, 9), seance(7, 15, 10)] });
    expect(await actualiserRappels(t, maintenant)).toBe(2);
    const appel = Notifications.scheduleNotificationAsync.mock.calls[0][0];
    expect(appel.identifier).toBe('a-rappel-1');
    expect(appel.trigger).toEqual({ type: 'date', date: new Date(2026, 11, 14, 8, 45), channelId: 'rappels' });
    Platform.OS = os;
  });

  test('canal Android refusé (Expo Go) : les rappels passent par le canal par défaut', async () => {
    const { Platform } = require('react-native');
    const os = Platform.OS;
    Platform.OS = 'android';
    await ecrireReglageRappel({ actif: true, delai: 10 });
    chargerSeances.mockResolvedValue({ seances: [seance(1, 14, 9)] });
    Notifications.setNotificationChannelAsync.mockRejectedValueOnce(new Error('rejected'));
    expect(await actualiserRappels(t, maintenant)).toBe(1);
    expect(Notifications.scheduleNotificationAsync.mock.calls[0][0].trigger).toEqual({ type: 'date', date: new Date(2026, 11, 14, 8, 50) });
    Platform.OS = os;
  });

  test('sans réseau : les rappels déjà programmés restent', async () => {
    await ecrireReglageRappel({ actif: true, delai: 10 });
    chargerSeances.mockRejectedValue(new Error('RESEAU'));
    expect(await actualiserRappels(t, maintenant)).toBeNull();
    expect(Notifications.cancelScheduledNotificationAsync).not.toHaveBeenCalled();
  });
});
