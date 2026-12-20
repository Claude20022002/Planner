// Rôle : fil des alertes (lot 13o) : annonces et alertes mêlées et triées, une information à une seule place, sections Nouvelles, Aujourd'hui, Hier, Cette semaine, Plus tôt autour de minuit, section figée d'une ligne touchée ; dates relatives en fr et en ; lecture au toucher par sa route ; données fictives.
import { planner } from '../src/api/client';
import { marquerAlerteLue } from '../src/api/donnees';
import { dateRelative, ecartJours } from '../src/alertes/dates';
import { elementsDuFil, figerSections, sectionsDuFil } from '../src/alertes/fil';

jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
jest.mock('../src/api/client', () => ({ planner: jest.fn(async () => ({})) }));

// Lundi 14 décembre 2026, 10 h, heure locale
const MAINTENANT = new Date(2026, 11, 14, 10, 0);
const il = (jours, heures = 0, minutes = 0) => new Date(2026, 11, 14 - jours, 10 - heures, -minutes);

const alerte = (id, date, extra = {}) => ({ id_notification: id, titre: 'Changement de salle', message: 'Salle B2.', type_notification: 'warning', lue: true, lien: '/emploi-du-temps/etudiant', date_envoi: date.toISOString(), ...extra });
const annonce = (id, date, extra = {}) => ({ id, titre: 'Forum', corps: 'Rendez-vous\n au hall.', date: date.toISOString(), lu_le: date.toISOString(), ...extra });

describe('fil', () => {
  test('annonces et alertes mêlées, la plus récente d’abord ; l’alerte d’une annonce n’est pas répétée', () => {
    const fil = elementsDuFil(
      [alerte(1, il(0, 1)), alerte(2, il(0, 3), { titre: 'Annonce : Forum', lien: '/annonces/7' })],
      [annonce(7, il(0, 2))],
    );
    expect(fil.map((e) => e.cle)).toEqual(['alerte-1', 'annonce-7']);
    expect(fil[1]).toMatchObject({ genre: 'annonce', texte: 'Rendez-vous au hall.', lien: '/annonces/7', apparence: { module: 'annonces', pastille: 'nouvelle' } });
    expect(fil[0].apparence).toEqual({ module: 'planning', pastille: 'salle' });
  });

  test('sans date lisible, la ligne va à la fin ; des listes absentes ne cassent rien', () => {
    const fil = elementsDuFil([alerte(1, il(3)), { ...alerte(2, il(0)), date_envoi: 'n’importe quoi' }], null);
    expect(fil.map((e) => e.id)).toEqual([1, 2]);
    expect(elementsDuFil(null, undefined)).toEqual([]);
  });

  test('une non lue va dans Nouvelles quelle que soit sa date ; les lues par jour civil', () => {
    const fil = elementsDuFil(
      [
        alerte(1, il(10), { lue: false }),
        alerte(2, il(0, 9)), // aujourd'hui, 1 h
        alerte(3, il(0, 10, 1)), // hier, 23 h 59
        alerte(4, il(2)),
        alerte(5, il(6)),
        alerte(6, il(7)),
      ],
      [],
    );
    const sections = sectionsDuFil(fil, MAINTENANT);
    expect(sections.map((s) => [s.cle, s.data.map((e) => e.id)])).toEqual([
      ['nouvelles', [1]],
      ['aujourdhui', [2]],
      ['hier', [3]],
      ['semaine', [4, 5]],
      ['plusTot', [6]],
    ]);
  });

  test('les sections vides sont omises', () => {
    expect(sectionsDuFil(elementsDuFil([alerte(1, il(0, 2))], []), MAINTENANT).map((s) => s.cle)).toEqual(['aujourdhui']);
    expect(sectionsDuFil([], MAINTENANT)).toEqual([]);
  });

  test('une ligne touchée garde sa section jusqu’au prochain chargement', () => {
    const avant = elementsDuFil([alerte(1, il(0, 2), { lue: false })], []);
    const rangees = figerSections(avant, MAINTENANT);
    const apres = avant.map((e) => ({ ...e, lue: true }));
    expect(sectionsDuFil(apres, MAINTENANT, rangees)[0].cle).toBe('nouvelles');
    expect(sectionsDuFil(apres, MAINTENANT)[0].cle).toBe('aujourdhui');
  });
});

describe('dates relatives', () => {
  test.each([
    [new Date(2026, 11, 14, 9, 59, 30), 'à l’instant', 'just now'],
    [new Date(2026, 11, 14, 9, 55), 'il y a 5 min', '5 min ago'],
    [new Date(2026, 11, 14, 8, 0), 'il y a 2 h', '2 h ago'],
    [new Date(2026, 11, 14, 0, 30), 'il y a 9 h', '9 h ago'],
    // Hier à 23 h 59 : un autre jour civil, donc « hier », même à dix heures d'écart
    [new Date(2026, 11, 13, 23, 59), 'hier', 'yesterday'],
    [new Date(2026, 11, 13, 8, 0), 'hier', 'yesterday'],
    [new Date(2026, 11, 10, 8, 0), 'jeudi', 'Thursday'],
    [new Date(2026, 11, 3, 8, 0), '3 déc.', '3 Dec'],
    [new Date(2025, 11, 3, 8, 0), '3 déc. 2025', '3 Dec 2025'],
  ])('%s', (date, fr, en) => {
    expect(dateRelative(date, MAINTENANT, 'fr')).toBe(fr);
    expect(dateRelative(date, MAINTENANT, 'en')).toBe(en);
  });

  test('une date à venir vaut « à l’instant » ; une date illisible ne s’écrit pas', () => {
    expect(dateRelative(new Date(2026, 11, 14, 11), MAINTENANT, 'fr')).toBe('à l’instant');
    expect(dateRelative('rien', MAINTENANT, 'fr')).toBe('');
    expect(dateRelative(null, MAINTENANT, 'fr')).toBe('');
  });

  test('l’écart en jours suit le calendrier, pas les 24 heures', () => {
    expect(ecartJours(new Date(2026, 11, 13, 23, 59), new Date(2026, 11, 14, 0, 1))).toBe(1);
    expect(ecartJours(new Date(2026, 11, 14, 0, 1), new Date(2026, 11, 14, 23, 59))).toBe(0);
  });
});

test('une alerte se marque lue par sa propre route', async () => {
  await marquerAlerteLue(42);
  expect(planner).toHaveBeenLastCalledWith('/notifications/42/lire', { method: 'PATCH' });
});
