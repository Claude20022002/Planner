/**
 * Modèle de la grille du studio et entrée de menu (EDT-09 E2) : jours et bandes, séances de chaque vue (lignée du
 * groupe, co-enseignant), heures d'une date sous un autre régime, deux régimes dans une case, rôles du menu.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dateDuJour, lundiDe, modeleGrille, seancesDeLaVue } from './modeleGrille.js';
import { voitLEntreeStudio } from './entreeStudio.js';

const creneau = (id, jour, debut, fin, regime = 'initiale') => ({ id_creneau: id, jour_semaine: jour, heure_debut: debut, heure_fin: fin, regime });
const seance = (id, date, idCreneau, extra) => ({
  id_affectation: id, date_seance: date, id_creneau: idCreneau, id_groupe: 2, id_user_enseignant: 7, id_salle: 3, id_enseignement: null, ...extra,
});
const jeu = () => ({
  semaine: { lundi: '2035-01-08', dimanche: '2035-01-14' },
  creneaux: [
    creneau(1, 'lundi', '08:30', '10:15'), creneau(2, 'lundi', '10:30', '12:15'), creneau(3, 'mardi', '08:30', '10:15'),
    creneau(4, 'lundi', '08:30', '10:15', 'alternance'),
  ],
  horaires: { '3|2035-01-09': { heure_debut: '08:00', heure_fin: '09:30' } },
  groupes: [{ id_groupe: 1, id_groupe_parent: null, regime: 'initiale' }, { id_groupe: 2, id_groupe_parent: 1, regime: 'initiale' }],
  enseignements: [{ id_enseignement: 5, groupes: [1], co_enseignants: [9] }],
  seances: [
    seance(10, '2035-01-08', 1),
    seance(11, '2035-01-08', 2, { id_groupe: 1, id_user_enseignant: 8, id_salle: 4, id_enseignement: 5 }),
    seance(12, '2035-01-09', 3, { id_groupe: 6, id_salle: 4 }),
    seance(13, '2035-01-08', 4, { id_groupe: 6, id_user_enseignant: 7 }),
  ],
});

test('dates de la semaine et lundi d’une date', () => {
  assert.equal(dateDuJour('2035-01-08', 6), '2035-01-14');
  assert.equal(lundiDe('2035-01-14'), '2035-01-08');
  assert.equal(lundiDe('2035-01-08'), '2035-01-08');
  assert.equal(lundiDe('2035-03-01'), '2035-02-26');
});

test('un groupe voit ses séances et celles de ses parents, pas celles d’un autre groupe', () => {
  assert.deepEqual(seancesDeLaVue(jeu(), { type: 'groupe', id: 2 }).map((s) => s.id_affectation), [10, 11]);
  assert.deepEqual(seancesDeLaVue(jeu(), { type: 'groupe', id: 1 }).map((s) => s.id_affectation), [11]);
});

test('un enseignant voit ses séances et celles où il est co-enseignant ; une salle, les siennes', () => {
  assert.deepEqual(seancesDeLaVue(jeu(), { type: 'enseignant', id: 7 }).map((s) => s.id_affectation), [10, 12, 13]);
  assert.deepEqual(seancesDeLaVue(jeu(), { type: 'enseignant', id: 9 }).map((s) => s.id_affectation), [11]);
  assert.deepEqual(seancesDeLaVue(jeu(), { type: 'salle', id: 4 }).map((s) => s.id_affectation), [11, 12]);
});

test('colonnes et lignes : jours qui ont des créneaux, bandes triées, régime du groupe', () => {
  const m = modeleGrille(jeu(), { type: 'groupe', id: 2 });
  assert.deepEqual(m.colonnes.map((c) => c.date), ['2035-01-08', '2035-01-09']);
  assert.deepEqual(m.lignes.map((l) => l.cle), ['08:30-10:15', '10:30-12:15']);
  assert.equal(m.cases.get('2035-01-08|08:30-10:15').id_creneau, 1);
  assert.equal(m.cases.get('2035-01-09|10:30-12:15'), undefined, 'pas de créneau le mardi à 10 h 30');
});

test('une date sous un autre horaire garde sa case et montre ses heures', () => {
  const c = modeleGrille(jeu(), { type: 'groupe', id: 2 }).cases.get('2035-01-09|08:30-10:15');
  assert.equal(c.id_creneau, 3);
  assert.deepEqual([c.heure_debut, c.heure_fin], ['08:00', '09:30']);
});

test('deux régimes dans la même bande : une seule case, toutes ses séances', () => {
  const c = modeleGrille(jeu(), { type: 'enseignant', id: 7 }).cases.get('2035-01-08|08:30-10:15');
  assert.deepEqual(c.seances.map((s) => s.id_affectation).sort(), [10, 13]);
});

test('entrée de menu : planificateur, direction, observateur avec planning.lire, et eux seuls', () => {
  const compte = (roles, droits = ['planning.lire']) => ({ roles, droits });
  for (const r of ['resp_planification', 'direction', 'observateur']) assert.equal(voitLEntreeStudio(compte([r])), true, r);
  assert.equal(voitLEntreeStudio(compte(['vie_scolaire'])), false);
  assert.equal(voitLEntreeStudio(compte(['direction'], [])), false);
  assert.equal(voitLEntreeStudio(null), false);
});

test('la semaine en liste : jour après jour, cases dans l’ordre des bandes, sans ligne pour une bande absente du jour', async () => {
  const { joursDeLaListe } = await import('./modeleGrille.js');
  const jours = joursDeLaListe(modeleGrille(jeu(), { type: 'groupe', id: 2 }));
  assert.deepEqual(jours.map((j) => j.jour), ['lundi', 'mardi']);
  assert.deepEqual(jours[0].cases.map((c) => c.ligne), ['08:30-10:15', '10:30-12:15']);
  assert.deepEqual(jours[1].cases.map((c) => c.ligne), ['08:30-10:15'], 'le mardi n’a pas la bande de 10 h 30');
  assert.equal(jours[1].cases[0].heure_debut, '08:00', 'heures de la date sous un autre régime');
});
