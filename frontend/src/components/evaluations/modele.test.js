// Contrôle la saisie de zéro et d'une absence, et les décisions d'un dossier incomplet.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { corpsNote, decisionsCompletes, estInterruption, notePourTentative } from './modele.js';

test('distingue zéro, absence et note à saisir sans envoyer de champs étrangers', () => {
  assert.deepEqual(corpsNote({ etat: 'note', valeur: '0', motif_absence: 'ancien' }, 2, 1, 20),
    { revision: 2, tentative: 1, etat: 'note', valeur: '0' });
  assert.deepEqual(corpsNote({ etat: 'absent', valeur: '0', motif_absence: '  motif  ' }, 2, 1, 20),
    { revision: 2, tentative: 1, etat: 'absent', motif_absence: 'motif' });
  assert.deepEqual(corpsNote({ etat: 'a_saisir', valeur: '0', motif_absence: 'ancien' }, 2, 1, 20),
    { revision: 2, tentative: 1, etat: 'a_saisir' });
  assert.equal(notePourTentative([{ tentative: 1, etat: 'note', valeur: 0 }], 1).valeur, 0);
});

test('accepte une virgule et vérifie le barème et les six décimales', () => {
  assert.equal(corpsNote({ etat: 'note', valeur: '10,125' }, 1, 2, 20).valeur, '10.125');
  for (const valeur of ['', 'abc', '20.01', '0.0000001', '-1']) {
    assert.equal(corpsNote({ etat: 'note', valeur }, 1, 2, 20), null);
  }
});

test('demande toutes les décisions et exige l’ajournement pour les dossiers incomplets', () => {
  const dossiers = [{ id_inscription: 3, etat: 'incomplet' }, { id_inscription: 4, etat: 'complet' }];
  assert.equal(decisionsCompletes(dossiers, { 3: 'valide', 4: 'valide' }), null);
  assert.equal(decisionsCompletes(dossiers, { 3: 'ajourne' }), null);
  assert.deepEqual(decisionsCompletes(dossiers, { 3: 'ajourne', 4: 'non_valide' }), [
    { id_inscription: 3, decision: 'ajourne' }, { id_inscription: 4, decision: 'non_valide' },
  ]);
});

test('demande une relecture si la réponse a pu être perdue ou la révision changée', () => {
  assert.equal(estInterruption(new TypeError('réseau')), true);
  assert.equal(estInterruption({ status: 500 }), true);
  assert.equal(estInterruption({ status: 409, response: { data: { code: 'revision_obsolete' } } }), true);
  assert.equal(estInterruption({ status: 400 }), false);
});
