jest.mock('../src/api/client', () => ({
  planner: jest.fn(),
}));
jest.mock('../src/api/donnees', () => ({
  chargerSeances: jest.fn(),
}));

/**
 * Absences : séance terminée sans présence ; annulée / à venir exclues ; taux et regroupements.
 */
import { planner } from '../src/api/client';
import { chargerSeances } from '../src/api/donnees';
import {
  estAbsence,
  fenetresEdt,
  resumerAbsences,
  chargerAbsences,
  JOURS_MAX_EDT,
} from '../src/etudes/absences';

const maintenant = new Date(2026, 11, 9, 12, 0, 0);

const seance = (id, { status = 'planifie', endOffsetH = -2, date = '2026-12-08', course = 'Algo', courseCode = 'ALG' } = {}) => ({
  id,
  status,
  date,
  course,
  courseCode,
  end: new Date(maintenant.getTime() + endOffsetH * 3600 * 1000),
  start: new Date(maintenant.getTime() + (endOffsetH - 2) * 3600 * 1000),
});

beforeEach(() => {
  planner.mockReset();
  chargerSeances.mockReset();
});

test('fenêtres EDT découpent au-delà de 62 jours', () => {
  const du = new Date(2026, 8, 1);
  const au = new Date(2026, 11, 9);
  const lots = fenetresEdt(du, au);
  expect(lots.length).toBeGreaterThan(1);
  for (const lot of lots) {
    const jours = Math.round((lot.au - lot.du) / 864e5);
    expect(jours).toBeLessThanOrEqual(JOURS_MAX_EDT - 1);
  }
});

test('absence = terminée sans présence ; annulée et à venir exclues', () => {
  const presences = [{ id_affectation: 2 }];
  expect(estAbsence(seance(1), presences, maintenant)).toBe(true);
  expect(estAbsence(seance(2), presences, maintenant)).toBe(false);
  expect(estAbsence(seance(3, { status: 'annule' }), presences, maintenant)).toBe(false);
  expect(estAbsence(seance(6, { status: 'a_reprogrammer' }), presences, maintenant)).toBe(false);
  expect(estAbsence(seance(4, { endOffsetH: 3 }), presences, maintenant)).toBe(false);
});

test('résumé : par cours, par mois et taux', () => {
  const seances = [
    seance(1, { date: '2026-11-10', courseCode: 'ALG', course: 'Algo' }),
    seance(2, { date: '2026-11-12', courseCode: 'ALG', course: 'Algo' }),
    seance(3, { date: '2026-12-01', courseCode: 'BD', course: 'Bases' }),
    seance(4, { status: 'annule', date: '2026-12-02' }),
    seance(5, { endOffsetH: 5, date: '2026-12-09' }),
  ];
  const resume = resumerAbsences(seances, [{ id_affectation: 2 }], maintenant);
  expect(resume.totalTerminees).toBe(3);
  expect(resume.totalAbsences).toBe(2);
  expect(resume.taux).toBeCloseTo(2 / 3);
  expect(resume.parCours.find((c) => c.code === 'ALG').nombre).toBe(1);
  expect(resume.parMois.map((m) => m.mois)).toEqual(['2026-11', '2026-12']);
});

test('chargerAbsences croise API présences et séances', async () => {
  planner.mockResolvedValue([{ id_affectation: 10, marque_le: '2026-12-01' }]);
  chargerSeances.mockResolvedValue({
    seances: [
      seance(10, { date: '2026-12-01' }),
      seance(11, { date: '2026-12-02' }),
    ],
    examens: [],
    evenements: [],
  });
  const resume = await chargerAbsences({
    du: new Date(2026, 11, 1),
    au: new Date(2026, 11, 9),
    maintenant,
  });
  expect(planner).toHaveBeenCalledWith('/presences/miennes');
  expect(resume.totalAbsences).toBe(1);
  expect(resume.absences[0].id).toBe(11);
});

test('100 présences : une séance antérieure à la plus ancienne n’est pas une absence', () => {
  const plusVieille = new Date(2026, 11, 1, 12, 0, 0);
  const presences = Array.from({ length: 100 }, (_, i) => ({
    id_affectation: 1000 + i,
    marque_le: plusVieille,
  }));
  const ancienne = seance(1, { date: '2026-11-10' });
  const duJour = seance(8, { date: '2026-12-01' });
  const recente = seance(2, { date: '2026-12-02' });
  expect(estAbsence(ancienne, presences, maintenant)).toBe(false);
  expect(estAbsence(duJour, presences, maintenant)).toBe(true);
  expect(estAbsence(recente, presences, maintenant)).toBe(true);
  const resume = resumerAbsences([ancienne, duJour, recente], presences, maintenant);
  expect(resume.depuis).toBe('2026-12-01');
  expect(resume.absences.map((s) => s.id)).toEqual([8, 2]);
  expect(resume.totalTerminees).toBe(2);
  expect(resume.inconnues.map((s) => s.id)).toEqual([1]);
  expect(resume.taux).toBe(1);
});

test('99 présences : la séance ancienne sans présence reste une absence', () => {
  const presences = Array.from({ length: 99 }, (_, i) => ({
    id_affectation: 1000 + i,
    marque_le: new Date(2026, 11, 1, 12, 0, 0),
  }));
  expect(estAbsence(seance(1, { date: '2026-11-10' }), presences, maintenant)).toBe(true);
});

test('sans dates, la période part du début de l’année active', async () => {
  planner.mockImplementation(async (chemin) => {
    if (chemin === '/calendrier/annees') {
      return [{ id_annee: 1, active: true, date_debut: '2026-09-01', date_fin: '2027-07-15', periodes: [] }];
    }
    return [];
  });
  chargerSeances.mockResolvedValue({ seances: [], examens: [], evenements: [] });
  const resume = await chargerAbsences({ maintenant, au: maintenant });
  expect(planner).toHaveBeenCalledWith('/calendrier/annees');
  expect(resume.du).toBe('2026-09-01');
  expect(chargerSeances.mock.calls.length).toBeGreaterThan(1);
});
