// Rôle : règles du fil du jour de la version A (plan mob-version-a.md, § 4.4, A6 à A10) : pauses,
// repère « maintenant », durée, casse des noms, lieu avec bâtiment et étage.
import { casseNormale, duree, elementsFil, lieuSeance, texteDuree } from '../../src/a/fil';

const seance = (id, debut, fin, autres = {}) => {
  const heure = (h) => new Date(2026, 11, 10, ...h.split(':').map(Number));
  return { id, date: '2026-12-10', start: heure(debut), end: heure(fin), status: 'planifie', ...autres };
};
const a = (h) => new Date(2026, 11, 10, ...h.split(':').map(Number));
const types = (elements) => elements.map((e) => (e.type === 'seance' ? e.seance.id : e.type === 'pause' ? `pause ${e.minutes}` : e.type));

// Traduction de test : la clé et ses valeurs, pour lire ce que la règle demande
const t = (cle, v = {}) => [cle, ...Object.values(v)].join(' ');

const MATIN = seance(1, '08:30', '10:00');
const MILIEU = seance(2, '10:15', '12:00');
const APRES = seance(3, '13:30', '15:00');

test('les pauses entre deux séances, dans l’ordre, sans pause nulle (A7)', () => {
  expect(types(elementsFil([APRES, MATIN, MILIEU]))).toEqual([1, 'pause 15', 2, 'pause 90', 3]);
  expect(types(elementsFil([MATIN, seance(4, '10:00', '11:00')]))).toEqual([1, 4]);
});

test('une séance annulée ne borne pas de pause', () => {
  const annulee = seance(5, '10:15', '12:00', { status: 'annule' });
  expect(types(elementsFil([MATIN, annulee, APRES]))).toEqual([1, 5, 'pause 210', 3]);
});

test('le repère « maintenant » tombe dans la pause où l’on est, aujourd’hui seulement (A6)', () => {
  expect(types(elementsFil([MATIN, MILIEU, APRES], a('12:40')))).toEqual([1, 'pause 15', 2, 'pause 90', 'maintenant', 3]);
  // Pendant une séance, avant la première ou après la dernière : pas de repère
  expect(types(elementsFil([MATIN, MILIEU], a('09:00')))).not.toContain('maintenant');
  expect(types(elementsFil([MATIN, MILIEU], a('07:00')))).not.toContain('maintenant');
  expect(types(elementsFil([MATIN, MILIEU], a('18:00')))).not.toContain('maintenant');
  expect(types(elementsFil([MATIN, MILIEU], null))).not.toContain('maintenant');
});

test('durée d’une séance (A8)', () => {
  expect(duree(seance(6, '09:00', '10:45'))).toEqual({ heures: 1, minutes: 45 });
  expect(texteDuree(t, duree(seance(6, '09:00', '10:45')))).toBe('a.seance.duree 1 45');
  expect(texteDuree(t, duree(seance(7, '09:00', '11:00')))).toBe('a.seance.dureeHeures 2');
  expect(texteDuree(t, duree(seance(8, '09:00', '09:45')))).toBe('a.seance.dureeMinutes 45');
  expect(texteDuree(t, duree(seance(9, '09:05', '10:10')))).toBe('a.seance.duree 1 05');
  expect(duree({})).toBeNull();
});

test('noms en casse normale (A9, RI-26)', () => {
  expect(casseNormale('Nadia OUAZZANI')).toBe('Nadia Ouazzani');
  expect(casseNormale('Jean-Pierre EL AMRANI')).toBe('Jean-Pierre El Amrani');
  expect(casseNormale('Élodie ÉTIENNE')).toBe('Élodie Étienne');
  expect(casseNormale('Marie Curie')).toBe('Marie Curie');
  expect(casseNormale('')).toBe('');
  expect(casseNormale(undefined)).toBe('');
});

test('lieu : salle, bâtiment et étage quand ils existent, ou « à distance » (A10)', () => {
  expect(lieuSeance(t, { room: 'G-S01', building: 'Gandhi', floor: 2 })).toBe('a.seance.salle G-S01 · a.seance.batiment Gandhi · a.seance.etage 2');
  expect(lieuSeance(t, { room: 'G-S01', building: '', floor: 0 })).toBe('a.seance.salle G-S01 · a.seance.rezDeChaussee');
  expect(lieuSeance(t, { room: 'G-S01', building: '', floor: null })).toBe('a.seance.salle G-S01');
  expect(lieuSeance(t, { aDistance: true, room: '' })).toBe('a.seance.aDistance');
  expect(lieuSeance(t, { room: '' })).toBeNull();
});
