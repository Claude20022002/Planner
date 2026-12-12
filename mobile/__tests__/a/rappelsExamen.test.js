/**
 * Rappels avant un examen (A30 du plan mob-version-a.md ; réponses de Whissy du 12 déc.) : règle
 * (trois jours avant à 18 h, le jour même à 7 h sauf s'il tombe à 1 h du début, 1 h avant ;
 * passés et lointains écartés), contenu, et programmation sur le téléphone avec ou sans les
 * rappels de cours. Données fictives.
 */
jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
jest.mock('../../src/api/donnees', () => ({ chargerSeances: jest.fn() }));
jest.mock('../../src/notifications', () => ({
  Notifications: {
    getPermissionsAsync: jest.fn(async () => ({ status: 'granted' })),
    requestPermissionsAsync: jest.fn(async () => ({ status: 'granted' })),
    getAllScheduledNotificationsAsync: jest.fn(async () => []),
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
import { contenuRappelExamen, debutExamen, rappelsExamens } from '../../src/a/rappelsExamen';
import { actualiserRappels, ecrireReglageRappel } from '../../src/a/rappelsTelephone';

// Lundi 14 déc., 8 h ; la limite des rappels est 7 jours plus loin
const maintenant = new Date(2026, 11, 14, 8, 0);
const limite = new Date(2026, 11, 21, 8, 0);
const examen = (id, date, heure, autres = {}) => ({ id, titre: 'Algèbre 1', date, heure_debut: heure, heure_fin: '11:00:00', salles: ['Salle A', 'Salle B'], ...autres });
const t = (cle, v = {}) => `${cle}${Object.keys(v).length ? JSON.stringify(v) : ''}`;
const quand = (rappels) => rappels.map((r) => [r.identifiant, r.date]);

describe('règle', () => {
  test('début lu en heure de l’école ; illisible, aucun rappel', () => {
    expect(debutExamen(examen(1, '2026-12-17', '09:00:00'))).toEqual(new Date(2026, 11, 17, 9, 0));
    expect(debutExamen(examen(1, '2026-12-17', null))).toBeNull();
    expect(rappelsExamens([examen(1, '2026-12-17', null), examen(null, '2026-12-17', '09:00:00')], { maintenant, limite })).toEqual([]);
  });

  test('trois rappels : trois jours avant à 18 h, le jour même à 7 h, 1 h avant', () => {
    expect(quand(rappelsExamens([examen(4, '2026-12-17', '09:00:00')], { maintenant, limite }))).toEqual([
      ['a-rappel-examen-4-jours', new Date(2026, 11, 14, 18, 0)],
      ['a-rappel-examen-4-matin', new Date(2026, 11, 17, 7, 0)],
      ['a-rappel-examen-4-heure', new Date(2026, 11, 17, 8, 0)],
    ]);
  });

  test('examen à 8 h : pas de rappel de 7 h, celui d’1 h avant suffit ; rappel passé écarté', () => {
    expect(quand(rappelsExamens([examen(5, '2026-12-15', '08:00:00')], { maintenant, limite }))).toEqual([['a-rappel-examen-5-heure', new Date(2026, 11, 15, 7, 0)]]);
  });

  test('au-delà de 7 jours, seuls les rappels déjà dans la limite sont gardés', () => {
    expect(quand(rappelsExamens([examen(6, '2026-12-23', '09:00:00')], { maintenant, limite }))).toEqual([['a-rappel-examen-6-jours', new Date(2026, 11, 20, 18, 0)]]);
  });

  test('contenu : « Examen : » et le titre, le moment, l’heure et les salles ; le lien ouvre le jour', () => {
    const [jours, , heure] = rappelsExamens([examen(4, '2026-12-17', '09:00:00')], { maintenant, limite });
    const contenu = contenuRappelExamen(t, jours);
    expect(contenu.title).toBe('a.rappel.examenTitre{"titre":"Algèbre 1"}');
    expect(contenu.body).toBe('a.rappel.examenJours{"heure":"09:00"} · Salle A, Salle B');
    expect(contenu.data).toEqual({ lien: '/emploi-du-temps?date=2026-12-17' });
    expect(contenuRappelExamen(t, heure).body).toBe('a.rappel.examenHeure{"heure":"09:00"} · Salle A, Salle B');
  });
});

describe('programmation sur le téléphone', () => {
  const seance = { id: 9, course: 'Réseaux', start: new Date(2026, 11, 14, 10, 0), status: 'planifie' };

  beforeEach(async () => {
    jest.clearAllMocks();
    await AsyncStorage.clear();
  });

  test('examens seuls : dix jours lus, rappels d’examen sans rappel de cours', async () => {
    await ecrireReglageRappel({ actif: false, examens: true });
    chargerSeances.mockResolvedValue({ seances: [seance], examens: [examen(4, '2026-12-17', '09:00:00')] });
    expect(await actualiserRappels(t, maintenant)).toBe(3);
    expect(chargerSeances).toHaveBeenCalledWith(maintenant, new Date(2026, 11, 24, 8, 0));
    const ids = Notifications.scheduleNotificationAsync.mock.calls.map(([n]) => n.identifier);
    expect(ids).toEqual(['a-rappel-examen-4-jours', 'a-rappel-examen-4-matin', 'a-rappel-examen-4-heure']);
  });

  test('cours et examens : tous programmés, du plus proche au plus lointain', async () => {
    await ecrireReglageRappel({ actif: true, delai: 10, examens: true });
    chargerSeances.mockResolvedValue({ seances: [seance], examens: [examen(4, '2026-12-17', '09:00:00')] });
    expect(await actualiserRappels(t, maintenant)).toBe(4);
    const appels = Notifications.scheduleNotificationAsync.mock.calls.map(([n]) => n);
    expect(appels.map((n) => n.identifier)).toEqual(['a-rappel-9', 'a-rappel-examen-4-jours', 'a-rappel-examen-4-matin', 'a-rappel-examen-4-heure']);
    expect(appels[0].content.title).toBe('Réseaux');
    expect(appels[1].trigger.date).toEqual(new Date(2026, 11, 14, 18, 0));
  });

  test('cours seuls : les examens lus n’ont pas de rappel', async () => {
    await ecrireReglageRappel({ actif: true, delai: 10 });
    chargerSeances.mockResolvedValue({ seances: [seance], examens: [examen(4, '2026-12-17', '09:00:00')] });
    expect(await actualiserRappels(t, maintenant)).toBe(1);
  });
});
