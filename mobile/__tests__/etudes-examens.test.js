jest.mock('../src/api/donnees', () => ({
  chargerSeances: jest.fn(),
}));

/**
 * Examens publiés : tri à venir puis passés ; normalisation ; borne 62 jours.
 */
import { chargerSeances } from '../src/api/donnees';
import { trierExamens, estAVenir, normaliserExamen, chargerExamens } from '../src/etudes/examens';

const maintenant = new Date(2026, 11, 9, 12, 0, 0);

beforeEach(() => chargerSeances.mockReset());

test('normalise date, heures, salles et cours', () => {
  const x = normaliserExamen({
    id: 1,
    titre: 'Partiel',
    date: '2026-12-15T00:00:00.000Z',
    heure_debut: '09:00:00',
    heure_fin: '11:00:00',
    cours: { code: 'ALG', nom: 'Algo' },
    salles: ['A101', null, 'B2'],
  });
  expect(x).toEqual({
    id: 1,
    titre: 'Partiel',
    date: '2026-12-15',
    heure_debut: '09:00',
    heure_fin: '11:00',
    cours: { code: 'ALG', nom: 'Algo' },
    salles: ['A101', 'B2'],
  });
});

test("à venir d'abord, puis passés du plus récent", () => {
  const { aVenir, passes, tous } = trierExamens(
    [
      { id: 1, date: '2026-12-01', heure_debut: '10:00', titre: 'passé' },
      { id: 2, date: '2026-12-20', heure_debut: '14:00', titre: 'loin' },
      { id: 3, date: '2026-12-10', heure_debut: '09:00', titre: 'bientôt' },
    ],
    maintenant
  );
  expect(aVenir.map((x) => x.id)).toEqual([3, 2]);
  expect(passes.map((x) => x.id)).toEqual([1]);
  expect(tous.map((x) => x.id)).toEqual([3, 2, 1]);
  expect(estAVenir(aVenir[0], maintenant)).toBe(true);
});

test("chargerExamens lit le champ examens de l'EDT", async () => {
  chargerSeances.mockResolvedValue({
    seances: [],
    evenements: [],
    examens: [{ id: 7, date: '2026-12-18', heure_debut: '08:00', titre: 'Final', cours: { code: 'X', nom: 'Y' }, salles: ['C1'] }],
  });
  const lot = await chargerExamens({
    du: new Date(2026, 11, 9),
    au: new Date(2026, 11, 20),
    maintenant,
  });
  expect(lot.aVenir).toHaveLength(1);
  expect(lot.aVenir[0].id).toBe(7);
  expect(lot.convocationsDisponibles).toBe(false);
  expect(lot.aujourdhui).toBe('2026-12-09');
});

test("la date du jour reste celle de l'horloge murale en fin de journée", async () => {
  chargerSeances.mockResolvedValue({ seances: [], evenements: [], examens: [] });
  const tard = new Date(2026, 11, 9, 23, 30, 0);
  const lot = await chargerExamens({ du: tard, au: tard, maintenant: tard });
  expect(lot.aujourdhui).toBe('2026-12-09');
});
