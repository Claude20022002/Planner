jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
jest.mock('expo-secure-store', () => {
  const coffre = new Map();
  return {
    WHEN_UNLOCKED_THIS_DEVICE_ONLY: 'unlocked',
    getItemAsync: jest.fn(async (k) => coffre.get(k) ?? null),
    setItemAsync: jest.fn(async (k, v) => void coffre.set(k, v)),
    deleteItemAsync: jest.fn(async (k) => void coffre.delete(k)),
  };
});
jest.mock('../src/api/donnees', () => ({
  chargerSeances: jest.fn(),
}));

/**
 * MOB-06 : préchargement de 28 jours — semaine jamais ouverte lisible hors ligne,
 * échec silencieux, rien sans session, effacement à la déconnexion.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { chargerSeances } from '../src/api/donnees';
import { definirJetons } from '../src/api/client';
import { PREFIXE, lireCache, viderCache } from '../src/cache';
import {
  cleSemaine,
  decouperParSemaine,
  fenetrePrechargement,
  lundiDe,
  prechargerSemaines,
  reinitialiserPrechargement,
} from '../src/semaine/prechargement';

const maintenant = new Date(2026, 11, 9, 12, 0, 0); // mercredi 9 déc. 2026

beforeEach(async () => {
  await AsyncStorage.clear();
  reinitialiserPrechargement();
  chargerSeances.mockReset();
  await definirJetons(null);
  process.env.EXPO_PUBLIC_API_URL = 'https://planner.test';
});

test('découpe 28 jours en quatre clés semaine.AAAA-MM-JJ (lundi)', () => {
  const { du } = fenetrePrechargement(maintenant);
  expect(cleSemaine(du)).toBe('semaine.2026-11-30');
  const lots = decouperParSemaine(
    {
      seances: [
        { id: 1, date: '2026-12-01' },
        { id: 2, date: '2026-12-09' },
        { id: 3, date: '2026-12-16' },
      ],
      evenements: [{ id: 10, date_debut: '2026-12-08', date_fin: '2026-12-10', type: 'vacances' }],
      examens: [{ id: 20, date: '2026-12-17' }],
    },
    du
  );
  expect(lots.map((l) => l.cle)).toEqual(['semaine.2026-11-30', 'semaine.2026-12-07', 'semaine.2026-12-14', 'semaine.2026-12-21']);
  expect(lots[0].donnees.seances.map((s) => s.id)).toEqual([1]);
  expect(lots[1].donnees.seances.map((s) => s.id)).toEqual([2]);
  expect(lots[1].donnees.evenements).toHaveLength(1);
  expect(lots[2].donnees.examens.map((x) => x.id)).toEqual([20]);
});

test('semaine jamais ouverte lisible hors ligne après préchargement', async () => {
  await definirJetons({ acces: 'a', renouvellement: 'r', origine: 'https://planner.test' });
  const semaineSuivante = cleSemaine(lundiDe(new Date(2026, 11, 14))); // lundi 14 déc.
  expect(await lireCache(semaineSuivante)).toBeNull();

  chargerSeances.mockResolvedValue({
    seances: [{ id: 42, date: '2026-12-16', course: 'Anglais' }],
    evenements: [],
    examens: [],
  });

  const resultat = await prechargerSemaines({ forcer: true, maintenant });
  expect(resultat.ok).toBe(true);
  expect(resultat.cles).toContain(semaineSuivante);

  const cache = await lireCache(semaineSuivante);
  expect(cache).not.toBeNull();
  expect(cache.le).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  expect(cache.donnees.seances).toEqual([{ id: 42, date: '2026-12-16', course: 'Anglais' }]);
});

test('échec silencieux : pas de throw, cache inchangé', async () => {
  await definirJetons({ acces: 'a', renouvellement: 'r', origine: 'https://planner.test' });
  chargerSeances.mockRejectedValue(new Error('réseau'));
  await expect(prechargerSemaines({ forcer: true, maintenant })).resolves.toEqual({ ok: false, raison: 'echec' });
  const cles = (await AsyncStorage.getAllKeys()).filter((c) => c.startsWith(`${PREFIXE}semaine.`));
  expect(cles).toEqual([]);
});

test('pas de préchargement sans session', async () => {
  chargerSeances.mockResolvedValue({ seances: [], evenements: [], examens: [] });
  await expect(prechargerSemaines({ forcer: true, maintenant })).resolves.toEqual({ ok: false, raison: 'sans-session' });
  expect(chargerSeances).not.toHaveBeenCalled();
});

test('viderCache efface les semaines préchargées (déconnexion)', async () => {
  await definirJetons({ acces: 'a', renouvellement: 'r', origine: 'https://planner.test' });
  chargerSeances.mockResolvedValue({
    seances: [{ id: 1, date: '2026-12-09' }],
    evenements: [],
    examens: [],
  });
  await prechargerSemaines({ forcer: true, maintenant });
  const avant = (await AsyncStorage.getAllKeys()).filter((c) => c.startsWith(`${PREFIXE}semaine.`));
  expect(avant.length).toBe(4);
  await viderCache();
  const apres = (await AsyncStorage.getAllKeys()).filter((c) => c.startsWith(PREFIXE));
  expect(apres).toEqual([]);
});

test('déconnexion pendant la requête : aucune clé écrite', async () => {
  await definirJetons({ acces: 'a', renouvellement: 'r', origine: 'https://planner.test' });
  chargerSeances.mockImplementation(async () => {
    await definirJetons(null);
    return {
      seances: [{ id: 99, date: '2026-12-16', course: 'Anglais' }],
      evenements: [],
      examens: [],
    };
  });
  await expect(prechargerSemaines({ forcer: true, maintenant })).resolves.toEqual({ ok: false, raison: 'session-fermee' });
  const cles = (await AsyncStorage.getAllKeys()).filter((c) => c.startsWith(`${PREFIXE}semaine.`));
  expect(cles).toEqual([]);
});
