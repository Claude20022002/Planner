/**
 * Dates du studio (EDT-09 E2) : un formateur gardé par langue et par jeu d'options (correctif du 23 déc.,
 * profil du choix d'une séance) ne mélange ni les langues ni les options, et ne décale pas le jour.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dateCourte, formaterDate, nomDuJour } from './formats.js';

test('le formateur gardé rend la même date à chaque appel, sans mélanger langues ni options', () => {
  assert.equal(formaterDate('2035-01-08', 'fr'), '8 janvier 2035');
  assert.equal(formaterDate('2035-01-08', 'fr'), '8 janvier 2035');
  assert.equal(formaterDate('2035-01-08', 'en'), 'January 8, 2035');
  assert.equal(nomDuJour('2035-01-08', 'fr'), 'lundi');
  assert.equal(dateCourte('2035-01-08', 'fr'), '8 janv.');
  assert.equal(formaterDate('2035-01-09', 'fr', { weekday: 'long' }), 'mardi');
});
