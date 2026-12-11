/**
 * Accès aux pages par droit nommé (VSC-03a, lot 3) : un compte de la scolarité n'a pas le rôle d'ancien modèle
 * « admin » et doit pourtant entrer ; les routes existantes gardent exactement leur règle d'avant.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { entreesJustificatifsPour, routeAutorisee } from './droits.js';

const scolarite = { role: 'enseignant', droits: ['justificatifs.traiter'] };
const etudiant = { role: 'etudiant', droits: ['justificatifs.deposer'] };
const admin = { role: 'admin', droits: [] };
const responsable = { role: 'enseignant', responsabilites: [3], droits: [] };

test('un droit nommé ouvre la page, quel que soit le rôle d\'ancien modèle', () => {
  assert.equal(routeAutorisee(scolarite, { requiredDroit: 'justificatifs.traiter' }), true);
  assert.equal(routeAutorisee(etudiant, { requiredDroit: 'justificatifs.deposer' }), true);
});

test('sans le droit, rien ne s\'ouvre : ni l\'étudiant, ni l\'enseignant, ni l\'ancien administrateur sans droit listé', () => {
  assert.equal(routeAutorisee(etudiant, { requiredDroit: 'justificatifs.traiter' }), false);
  assert.equal(routeAutorisee(scolarite, { requiredDroit: 'justificatifs.deposer' }), false);
  assert.equal(routeAutorisee(admin, { requiredDroit: 'justificatifs.traiter' }), false);
  assert.equal(routeAutorisee({ role: 'enseignant' }, { requiredDroit: 'justificatifs.traiter' }), false);
  assert.equal(routeAutorisee(null, { requiredDroit: 'justificatifs.traiter' }), false);
});

test('le droit demandé remplace le rôle : un rôle suffisant sans le droit ne passe pas', () => {
  assert.equal(routeAutorisee(admin, { requiredRole: 'admin', requiredDroit: 'justificatifs.traiter' }), false);
});

test('les routes existantes gardent leur règle d\'avant (rôle, responsable de filière, tout connecté)', () => {
  assert.equal(routeAutorisee(admin, { requiredRole: 'admin' }), true);
  assert.equal(routeAutorisee(etudiant, { requiredRole: 'admin' }), false);
  assert.equal(routeAutorisee(etudiant, { requiredRole: ['admin', 'etudiant'] }), true);
  assert.equal(routeAutorisee(responsable, { requiredRole: 'admin', allowResponsable: true }), true);
  assert.equal(routeAutorisee(etudiant, { requiredRole: 'admin', allowResponsable: true }), false);
  assert.equal(routeAutorisee(etudiant), true);
  assert.equal(routeAutorisee(null, {}), true);
});

test('les entrées de menu suivent les droits, et disparaissent tant que la fonction est éteinte', () => {
  assert.deepEqual(entreesJustificatifsPour(scolarite, true).map((e) => e.chemin), ['/gestion/justificatifs']);
  assert.deepEqual(entreesJustificatifsPour(etudiant, true).map((e) => e.chemin), ['/mes-absences']);
  assert.deepEqual(entreesJustificatifsPour(admin, true), []);
  assert.deepEqual(entreesJustificatifsPour({ role: 'enseignant' }, true), []);
  assert.deepEqual(entreesJustificatifsPour(scolarite, false), []);
  assert.deepEqual(entreesJustificatifsPour(etudiant, false), []);
  const les_deux = { droits: ['justificatifs.traiter', 'justificatifs.deposer'] };
  assert.equal(entreesJustificatifsPour(les_deux, true).length, 2);
});
