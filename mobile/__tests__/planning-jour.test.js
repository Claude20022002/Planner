// Rôle : contenu d'un jour du Planning (détail sous le Mois) : séances triées, examens et événements du jour.
import { evenementsDuJour, examensDuJour, seancesDuJour } from '../src/semaine/jour';

jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

describe('contenu d\'un jour', () => {
  const seances = [
    { id: 2, start: new Date(2026, 11, 9, 14, 0) },
    { id: 1, start: new Date(2026, 11, 9, 8, 30) },
    { id: 3, start: new Date(2026, 11, 10, 8, 30) },
    { id: 4, start: null },
  ];

  test('les séances du jour, dans l\'ordre de l\'heure', () => {
    expect(seancesDuJour(seances, '2026-12-09').map((s) => s.id)).toEqual([1, 2]);
    expect(seancesDuJour(seances, '2026-12-11')).toEqual([]);
  });

  test('le tri ne touche pas la liste de la semaine', () => {
    seancesDuJour(seances, '2026-12-09');
    expect(seances.map((s) => s.id)).toEqual([2, 1, 3, 4]);
  });

  test('examens du jour et événements qui couvrent ce jour', () => {
    expect(examensDuJour([{ id: 1, date: '2026-12-09' }, { id: 2, date: '2026-12-10' }], '2026-12-09').map((x) => x.id)).toEqual([1]);
    const evenements = [{ id: 1, date_debut: '2026-12-19', date_fin: '2027-01-03' }, { id: 2, date_debut: '2026-12-09', date_fin: '2026-12-09' }];
    expect(evenementsDuJour(evenements, '2026-12-09').map((e) => e.id)).toEqual([2]);
    expect(evenementsDuJour(evenements, '2027-01-01').map((e) => e.id)).toEqual([1]);
  });
});
