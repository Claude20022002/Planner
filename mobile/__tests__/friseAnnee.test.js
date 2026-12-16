/**
 * Frise de l'année : un férié ouvre son événement, un semestre ouvre un panneau,
 * aujourd'hui n'ouvre rien. Aucune route n'est bâtie avec un id_periode.
 */
import {
  dessinerFrise,
  elementsFrise,
  ouverture,
  partAnnee,
  routeElement,
} from '../src/etudes/friseAnnee';

const ANNEE = { date_debut: '2026-09-01', date_fin: '2027-07-15', libelle: '2026-2027' };

const calendrier = (extra = {}) => ({
  annee: ANNEE,
  periodes: [
    { id: 9, code: 'S1', libelle: 'Semestre 1', date_debut: '2026-09-01', date_fin: '2027-01-31' },
  ],
  vacances: [
    { id: 1, titre: 'Congé', type: 'vacances', date_debut: '2026-10-25', date_fin: '2026-11-02' },
  ],
  feries: [
    { id: 4, titre: 'Fête', type: 'ferie', date_debut: '2026-11-18', date_fin: '2026-11-18' },
  ],
  periodesExamens: [
    { id: 7, titre: 'Partiels', type: 'examen', date_debut: '2027-01-10', date_fin: '2027-01-24' },
  ],
  autres: [
    { id: 12, titre: 'Journée', type: 'autre', date_debut: '2026-12-02', date_fin: '2026-12-02' },
  ],
  aujourdhui: '2026-12-09',
  ...extra,
});

test('un férié a une route d’événement, un jalon aussi', () => {
  const liste = elementsFrise(calendrier());
  const ferie = liste.find((e) => e.type === 'ferie');
  const journee = liste.find((e) => e.type === 'autre');
  expect(routeElement(ferie)).toBe('/evenement/4');
  expect(ouverture(ferie)).toEqual({ genre: 'route', route: '/evenement/4' });
  expect(ouverture(journee)).toEqual({ genre: 'route', route: '/evenement/12' });
  expect(routeElement({ genre: 'jalon', id: '' })).toBeNull();
});

test('un semestre ouvre un panneau et jamais /evenement/ avec son id_periode', () => {
  const liste = elementsFrise(calendrier());
  const semestre = liste.find((e) => e.genre === 'semestre');
  expect(semestre.id).toBe(9);
  expect(routeElement(semestre)).toBeNull();
  expect(ouverture(semestre)).toEqual({ genre: 'panneau' });
  expect(JSON.stringify(ouverture(semestre))).not.toContain('evenement');
  const interdit = `/evenement/${semestre.id}`;
  expect(liste.map(routeElement).filter(Boolean)).not.toContain(interdit);
});

test('aujourd’hui n’ouvre rien, et il est absent hors de l’année', () => {
  const dans = elementsFrise(calendrier());
  const repere = dans.find((e) => e.genre === 'repere');
  expect(repere.date_debut).toBe('2026-12-09');
  expect(repere.id).toBeNull();
  expect(routeElement(repere)).toBeNull();
  expect(ouverture(repere)).toEqual({ genre: 'rien' });
  expect(elementsFrise(calendrier(), '2025-01-01').some((e) => e.genre === 'repere')).toBe(false);
  expect(elementsFrise(calendrier(), '2026-09-01').some((e) => e.genre === 'repere')).toBe(true);
  expect(elementsFrise(calendrier(), '2027-07-15').some((e) => e.genre === 'repere')).toBe(true);
});

test('la lecture suit l’ordre des dates', () => {
  const liste = elementsFrise(calendrier());
  expect(liste.map((e) => e.titre || e.genre)).toEqual([
    'Semestre 1',
    'Congé',
    'Fête',
    'Journée',
    'repere',
    'Partiels',
  ]);
});

test('une bande a une largeur, un jalon est un point, le repère est sur l’année', () => {
  const annee = { date_debut: '2026-09-01', date_fin: '2026-09-11' };
  expect(partAnnee('2026-09-01', annee.date_debut, annee.date_fin)).toBe(0);
  expect(partAnnee('2026-09-06', annee.date_debut, annee.date_fin)).toBe(0.5);
  expect(partAnnee('2026-09-11', annee.date_debut, annee.date_fin)).toBe(1);
  const liste = elementsFrise({
    annee,
    periodes: [{ id: 1, code: 'S1', libelle: 'Semestre', date_debut: '2026-09-01', date_fin: '2026-09-06' }],
    vacances: [],
    feries: [{ id: 4, titre: 'Fête', type: 'ferie', date_debut: '2026-09-06', date_fin: '2026-09-06' }],
    periodesExamens: [],
    autres: [],
    aujourdhui: '2026-09-11',
  });
  const dessin = dessinerFrise(annee, liste);
  const semestre = dessin.places.find((e) => e.genre === 'semestre');
  const ferie = dessin.places.find((e) => e.genre === 'jalon');
  const repere = dessin.places.find((e) => e.genre === 'repere');
  expect(dessin.largeur).toBe(10 * 8 + 32);
  expect(semestre.w).toBeGreaterThan(0);
  expect(ferie.w).toBe(0);
  expect(ferie.x).toBe(16 + 40);
  expect(repere.x).toBe(dessin.largeur - 16);
  expect(dessin.xRepere).toBe(repere.x);
});

test('deux bandes qui se chevauchent prennent deux voies', () => {
  const annee = { date_debut: '2026-09-01', date_fin: '2027-06-30' };
  const liste = elementsFrise({
    annee,
    periodes: [],
    vacances: [
      { id: 1, titre: 'A', type: 'vacances', date_debut: '2026-10-01', date_fin: '2026-10-20' },
      { id: 2, titre: 'B', type: 'vacances', date_debut: '2026-10-10', date_fin: '2026-10-25' },
    ],
    feries: [],
    periodesExamens: [],
    autres: [],
  });
  const dessin = dessinerFrise(annee, liste, { libellesSurLeDessin: false });
  const a = dessin.places.find((e) => e.titre === 'A');
  const b = dessin.places.find((e) => e.titre === 'B');
  expect(a.voie).toBe(0);
  expect(b.voie).toBe(1);
  expect(b.y).toBeGreaterThan(a.y);
});

test('sans année, la frise ne se dessine pas', () => {
  expect(dessinerFrise(null, [])).toEqual({ largeur: 0, hauteur: 0, places: [], xRepere: null });
});
