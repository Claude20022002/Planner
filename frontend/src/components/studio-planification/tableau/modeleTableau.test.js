/**
 * Modèle du tableau du jour (EDT-09 P1, pas 1) : colonnes du jour (régimes, Ramadan), jours ouverts, cases et
 * comptes, séance hors portée, séance sur un créneau inconnu, regroupement inconnu.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cleDeCase, colonnesDuJour, jourDe, joursOuverts, modeleTableau } from './modeleTableau.js';
import { CLE_SANS_SALLE } from './regroupements.js';
import { LUNDI, MARDI, horsFiliere3, jeuEssai, libellesEssai } from './jeuTableauEssai.js';

const modele = (options) => modeleTableau(jeuEssai(), libellesEssai(), { date: MARDI, ...options });
const ids = (liste) => liste.map((s) => s.id_affectation);

test('le jour d’une date, et les jours de la semaine qui ont des créneaux', () => {
  assert.equal(jourDe(MARDI), 'mardi');
  assert.equal(jourDe('2035-01-14'), 'dimanche');
  assert.deepEqual(joursOuverts(jeuEssai()), [LUNDI, MARDI]);
});

test('une colonne par bande du jour, tous régimes, avec les heures de Ramadan du jour', () => {
  const colonnes = colonnesDuJour(jeuEssai(), MARDI);
  assert.deepEqual(colonnes.map((c) => c.cle), ['08:30-10:15', '10:30-12:15', '13:00-14:45']);
  assert.deepEqual(colonnes[0].id_creneaux, [1, 3]);
  assert.deepEqual([colonnes[1].heure_debut, colonnes[1].heure_fin], ['10:00', '11:30']);
  assert.deepEqual(colonnes[1].origine, { heure_debut: '10:30', heure_fin: '12:15' });
  assert.deepEqual(colonnesDuJour(jeuEssai(), '2035-01-14'), []);
});

test('Salles : une case par ligne et par bande, ses séances, les comptes de lignes et de colonnes', () => {
  const m = modele();
  assert.equal(m.regroupement, 'salles');
  assert.equal(m.cases.size, m.lignes.length * m.colonnes.length);
  const laCase = m.cases.get(cleDeCase('salle:10', MARDI, '08:30-10:15'));
  assert.deepEqual(ids(laCase.seances), [100]);
  assert.deepEqual(laCase.id_creneaux, [1, 3]);
  assert.deepEqual(m.colonnes.map((c) => c.compte), [2, 1, 1]);
  assert.deepEqual(m.lignes.map((l) => [l.cle, l.compte]), [
    ['salle:12', 0], ['salle:11', 1], ['salle:10', 1], ['salle:14', 1], [CLE_SANS_SALLE, 1],
  ]);
});

test('une séance hors de la portée reste visible, marquée ; une séance sur un créneau inconnu est mise à part', () => {
  const m = modele({ estDansLaPortee: horsFiliere3 });
  const sansSalle = m.cases.get(cleDeCase(CLE_SANS_SALLE, MARDI, '13:00-14:45'));
  assert.deepEqual(ids(sansSalle.seances), [103]);
  assert.equal(sansSalle.seances[0].horsPortee, true);
  assert.equal(m.cases.get(cleDeCase('salle:10', MARDI, '08:30-10:15')).seances[0].horsPortee, undefined);
  assert.deepEqual(ids(m.sansColonne), [105]);
});

test('Enseignants : une séance compte une fois par colonne, même sur deux lignes (co-enseignant)', () => {
  const m = modele({ regroupement: 'enseignants' });
  assert.deepEqual(ids(m.cases.get(cleDeCase('enseignant:7', MARDI, '08:30-10:15')).seances), [100]);
  assert.deepEqual(ids(m.cases.get(cleDeCase('enseignant:9', MARDI, '08:30-10:15')).seances), [100]);
  assert.equal(m.colonnes[0].compte, 2);
});

test('Départements : chaque section compte ses séances sans doublon', () => {
  const m = modele({ regroupement: 'departements' });
  const informatique = m.sections.find((s) => s.nom === 'Informatique');
  assert.equal(informatique.lignes, 2);
  assert.equal(informatique.compte, 2);
});

test('Groupes : le CM occupe la ligne de la promotion et prend ses TD et TP ; un groupe réuni est pris aussi', () => {
  const m = modele({ regroupement: 'groupes', estDansLaPortee: horsFiliere3 });
  const bande = '08:30-10:15';
  assert.deepEqual(ids(m.cases.get(cleDeCase('groupe:1', MARDI, bande)).seances), [100]);
  assert.deepEqual(ids(m.cases.get(cleDeCase('groupe:2', MARDI, bande)).prisPar), [100]);
  assert.deepEqual(ids(m.cases.get(cleDeCase('groupe:4', MARDI, bande)).prisPar), [100]);
  assert.deepEqual(ids(m.cases.get(cleDeCase('groupe:3', MARDI, bande)).prisPar).sort(), [100, 102]);
  assert.deepEqual(m.cases.get(cleDeCase('groupe:1', MARDI, bande)).prisPar, []);
});

test('un regroupement inconnu retombe sur Salles', () => {
  assert.equal(modele({ regroupement: 'inconnu' }).regroupement, 'salles');
});
