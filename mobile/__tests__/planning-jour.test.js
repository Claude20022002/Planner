// Rôle : vue Jour du Planning (avenant 2) : jours de la semaine, passage d'un jour à l'autre, contenu d'un jour, textes FR et EN.
import { decalerJour, evenementsDuJour, examensDuJour, joursDeCours, jourDansLaSemaine, lundiDuJour, seancesDuJour } from '../src/semaine/jour';

jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

describe('jours de la semaine', () => {
  test('le lundi d\'un jour, dimanche compris (il appartient à la semaine qui finit)', () => {
    expect(iso(lundiDuJour('2026-12-09'))).toBe('2026-12-07');
    expect(iso(lundiDuJour('2026-12-07'))).toBe('2026-12-07');
    expect(iso(lundiDuJour('2026-12-13'))).toBe('2026-12-07');
  });

  test('six jours de cours, du lundi au samedi, même à cheval sur deux mois', () => {
    expect(joursDeCours(new Date(2026, 11, 28))).toEqual(['2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02']);
  });

  test('le jour suivant ou précédent saute le dimanche', () => {
    expect(decalerJour('2026-12-09', 1)).toBe('2026-12-10');
    expect(decalerJour('2026-12-12', 1)).toBe('2026-12-14');
    expect(decalerJour('2026-12-14', -1)).toBe('2026-12-12');
    expect(decalerJour('2026-12-13', 1)).toBe('2026-12-14');
  });

  test('passage à la vue Jour : jour retenu, sinon aujourd\'hui, sinon le lundi', () => {
    const lundi = new Date(2026, 11, 7);
    expect(jourDansLaSemaine('2026-12-10', lundi, '2026-12-09')).toBe('2026-12-10');
    expect(jourDansLaSemaine('2026-11-20', lundi, '2026-12-09')).toBe('2026-12-09');
    expect(jourDansLaSemaine('2026-11-20', lundi, '2026-11-20')).toBe('2026-12-07');
    expect(jourDansLaSemaine('2026-12-13', lundi, '2026-12-13')).toBe('2026-12-07');
  });
});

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

test('textes de la vue Jour en français et en anglais', () => {
  const i18n = require('../src/i18n').default;
  for (const langue of ['fr', 'en']) {
    for (const cle of ['app.semaine.vues.jour', 'app.semaine.jourPrecedent', 'app.semaine.jourSuivant']) {
      expect(i18n.getResource(langue, 'translation', cle)).toEqual(expect.any(String));
    }
  }
});
