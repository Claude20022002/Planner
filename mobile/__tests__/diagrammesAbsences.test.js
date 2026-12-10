jest.mock('../src/api/client', () => ({
  planner: jest.fn(),
}));
jest.mock('../src/api/donnees', () => ({
  chargerSeances: jest.fn(),
}));

/**
 * Diagrammes d'absences : le taux et les semaines sortent des séances et des
 * présences déjà fournies. Une liste de 100 présences borne la fenêtre.
 * Aucun diagramme « justifié ».
 */
import { resumeAffichable, resumerAbsences } from '../src/etudes/absences';
import {
  chiffreDuTaux,
  diagrammesAbsences,
  diagrammesDepuisResume,
  lundiDe,
  semainesDesAbsences,
} from '../src/etudes/diagrammesAbsences';

const maintenant = new Date(2026, 11, 9, 12, 0, 0);

const seance = (id, { status = 'planifie', endOffsetH = -2, date = '2026-12-08', course = 'Algo', courseCode = 'ALG', ...reste } = {}) => ({
  id,
  status,
  date,
  course,
  courseCode,
  end: new Date(maintenant.getTime() + endOffsetH * 3600 * 1000),
  start: new Date(maintenant.getTime() + (endOffsetH - 2) * 3600 * 1000),
  ...reste,
});

const CLES = ['chiffre', 'matieres', 'part', 'semaines', 'taux', 'terminees'];

test('le lundi ouvre la semaine, du lundi au dimanche', () => {
  expect(lundiDe('2026-12-07')).toBe('2026-12-07');
  expect(lundiDe('2026-12-09')).toBe('2026-12-07');
  expect(lundiDe('2026-12-13')).toBe('2026-12-07');
  expect(lundiDe('2026-12-14')).toBe('2026-12-14');
  expect(lundiDe('')).toBeNull();
});

test('le taux de présence est présents / séances terminées, pas le taux d’absence', () => {
  const seances = [
    seance(1, { date: '2026-12-07', course: 'Algo', courseCode: 'ALG' }),
    seance(2, { date: '2026-12-08', course: 'Algo', courseCode: 'ALG' }),
    seance(3, { date: '2026-12-09', course: 'Bases', courseCode: 'BD' }),
  ];
  const resume = resumerAbsences(seances, [{ id_affectation: 3, course: 'DepuisPresence' }], maintenant);
  expect(resume.taux).toBeCloseTo(2 / 3);
  const d = diagrammesAbsences(seances, [{ id_affectation: 3, matiere: 'Fausse', course: 'DepuisPresence' }], maintenant);
  expect(d.taux).toBeCloseTo(1 / 3);
  expect(d.chiffre).toBe(33);
  expect(d.part).toBe(0.33);
  expect(d.terminees).toBe(3);
  expect(d.matieres.map((m) => m.nom)).toEqual(['Algo']);
  expect(d.matieres[0].nombre).toBe(2);
  expect(JSON.stringify(d)).not.toContain('DepuisPresence');
  expect(JSON.stringify(d)).not.toContain('Fausse');
});

test('les semaines regroupent la date de la séance, y compris une semaine vide entre deux', () => {
  const seances = [
    seance(1, { date: '2026-11-30' }),
    seance(2, { date: '2026-12-14' }),
  ];
  const d = diagrammesAbsences(seances, [], maintenant);
  expect(d.semaines.map((s) => s.debut)).toEqual(['2026-11-30', '2026-12-07', '2026-12-14']);
  expect(d.semaines.map((s) => s.nombre)).toEqual([1, 0, 1]);
  expect(d.semaines[0].part).toBe(1);
  expect(d.semaines[1].part).toBe(0);
  expect(semainesDesAbsences([{ date: '2026-12-07' }, { date: '2026-12-09' }, { date: null }])).toEqual([
    { debut: '2026-12-07', nombre: 2 },
    { debut: null, nombre: 1 },
  ]);
});

test('100 présences : une séance antérieure ne compte ni au taux, ni par cours, ni par semaine', () => {
  const plusVieille = new Date(2026, 11, 1, 12, 0, 0);
  const presences = Array.from({ length: 100 }, (_, i) => ({
    id_affectation: 1000 + i,
    marque_le: plusVieille,
  }));
  const ancienne = seance(1, { date: '2026-11-10', course: 'Ancien', courseCode: 'ANC' });
  const presente = seance(1000, { date: '2026-12-01', course: 'Algo', courseCode: 'ALG' });
  const recente = seance(2, { date: '2026-12-02', course: 'Bases', courseCode: 'BD' });
  const d = diagrammesAbsences([ancienne, presente, recente], presences, maintenant);
  expect(d.terminees).toBe(2);
  expect(d.taux).toBeCloseTo(0.5);
  expect(d.chiffre).toBe(50);
  expect(d.matieres.map((m) => m.code)).toEqual(['BD']);
  expect(d.semaines.map((s) => s.debut)).toEqual([lundiDe('2026-12-02')]);
  expect(d.semaines.map((s) => s.debut)).not.toContain(lundiDe('2026-11-10'));
  expect(JSON.stringify(d)).not.toContain('Ancien');
});

test('aucun diagramme justifié, même si la séance porte un motif', () => {
  const d = diagrammesAbsences([
    seance(1, { justifiee: true, motif: 'maladie', statut: 'justifie' }),
  ], [], maintenant);
  expect(Object.keys(d).sort()).toEqual(CLES);
  expect(JSON.stringify(d)).not.toMatch(/justifi|motif|maladie/i);
  expect(chiffreDuTaux(null)).toBeNull();
  expect(diagrammesAbsences([], [], maintenant)).toMatchObject({
    taux: null, chiffre: null, part: 0, terminees: 0, matieres: [], semaines: [],
  });
});

test('le cache d’un résumé redonne les mêmes semaines que le résumé complet', () => {
  const seances = [
    seance(1, { date: '2026-11-30', course: 'Algo', courseCode: 'ALG' }),
    seance(2, { date: '2026-12-14', course: 'Bases', courseCode: 'BD' }),
    seance(3, { date: null, course: 'Secret', courseCode: 'SEC' }),
  ];
  const resume = resumerAbsences(seances, [], maintenant);
  const complet = diagrammesDepuisResume(resume);
  const cache = resumeAffichable(resume);
  const garde = diagrammesDepuisResume(cache);
  expect(garde.taux).toBeCloseTo(complet.taux);
  expect(garde.matieres).toEqual(complet.matieres);
  expect(complet.semaines.map((s) => s.nombre)).toEqual([1, 0, 1, 1]);
  expect(garde.semaines).toEqual(complet.semaines);
  expect(cache.semaines.every((s) => Object.keys(s).sort().join() === 'debut,nombre')).toBe(true);
  expect(JSON.stringify(cache.semaines)).not.toMatch(/Algo|Bases|Secret|SEC|"id"/);
});

test('un ancien cache sans semaines ne donne pas de diagramme des semaines', () => {
  const resume = resumerAbsences([seance(1, { date: '2026-12-02' })], [], maintenant);
  const { semaines, ...ancien } = resumeAffichable(resume);
  expect(semaines.length).toBeGreaterThan(0);
  const d = diagrammesDepuisResume(ancien);
  expect(d.semaines).toEqual([]);
  expect(d.taux).toBeCloseTo(diagrammesDepuisResume(resume).taux);
  expect(d.matieres).toEqual(diagrammesDepuisResume(resume).matieres);
});
