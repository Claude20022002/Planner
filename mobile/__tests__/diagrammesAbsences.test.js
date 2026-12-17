/**
 * Diagrammes : semaines et cours à partir d'une liste déjà mise en forme.
 * Le taux n'est calculé que si le résumé porte encore des présences, ce que
 * la liste du serveur ne fait pas.
 */
import { mettreEnForme } from '../src/etudes/absences';
import {
  chiffreDuTaux,
  diagrammesDepuisResume,
  lundiDe,
  semainesDesAbsences,
  tauxDePresence,
} from '../src/etudes/diagrammesAbsences';

test('le lundi ouvre la semaine, du lundi au dimanche', () => {
  expect(lundiDe('2026-12-07')).toBe('2026-12-07');
  expect(lundiDe('2026-12-09')).toBe('2026-12-07');
  expect(lundiDe('2026-12-13')).toBe('2026-12-07');
  expect(lundiDe('2026-12-14')).toBe('2026-12-14');
  expect(lundiDe('')).toBeNull();
});

test('les semaines regroupent les dates renvoyées, y compris une semaine vide entre deux', () => {
  const resume = mettreEnForme([
    { id_affectation: 1, date: '2026-11-30', cours: 'Algo', etat: 'a_justifier' },
    { id_affectation: 2, date: '2026-12-14', cours: 'Bases', etat: 'a_justifier' },
  ]);
  const figures = diagrammesDepuisResume(resume);
  expect(figures.semaines.map((s) => s.debut)).toEqual(['2026-11-30', '2026-12-07', '2026-12-14']);
  expect(figures.semaines.map((s) => s.nombre)).toEqual([1, 0, 1]);
  expect(figures.chiffre).toBeNull();
  expect(semainesDesAbsences([{ date: '2026-12-07' }, { date: '2026-12-09' }, { date: null }])).toEqual([
    { debut: '2026-12-07', nombre: 2 },
    { debut: null, nombre: 1 },
  ]);
});

test('aucun diagramme justifié, et le taux reste null sans présences', () => {
  const resume = mettreEnForme([
    { id_affectation: 1, date: '2026-12-02', cours: 'Algo', etat: 'justifiee', motif_refus: 'maladie' },
  ]);
  const figures = diagrammesDepuisResume(resume);
  expect(JSON.stringify(figures)).not.toMatch(/justifi|motif|maladie/i);
  expect(chiffreDuTaux(null)).toBeNull();
  expect(tauxDePresence({})).toBeNull();
  expect(diagrammesDepuisResume({ absences: [], parCours: [] })).toMatchObject({
    taux: null, chiffre: null, part: 0, terminees: 0, matieres: [], semaines: [],
  });
});

test('un résumé qui porte encore des séances terminées sait calculer un taux, sans le dessiner ici', () => {
  expect(tauxDePresence({ totalTerminees: 4, totalAbsences: 1 })).toBeCloseTo(0.75);
  const ancien = { totalTerminees: 4, totalAbsences: 1, parCours: [{ nom: 'Algo', code: 'ALG', nombre: 1 }] };
  expect(diagrammesDepuisResume(ancien).semaines).toEqual([]);
  expect(diagrammesDepuisResume(ancien).chiffre).toBe(75);
});
