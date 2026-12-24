/**
 * Textes des motifs d'EDT-03 sur le site (EDT-09 E2, réponse 3 du coordinateur) : les mêmes codes et les mêmes clés
 * de solution que `CATALOGUE_MOTIFS` du serveur, en français, anglais et arabe ; le français et l'anglais disent
 * exactement ce que dit le catalogue (l'apostrophe droite devient typographique) ; aucun texte vide.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CATALOGUE_MOTIFS } from '../../../../backend/services/generation/timefold/explications.js';
import fr from './explications.fr.js';
import en from './explications.en.js';
import ar from './explications.ar.js';

const typo = (s) => s.replace(/'/g, '’');

test('mêmes codes et mêmes clés de solution que le catalogue, dans les trois langues', () => {
  const codes = Object.keys(CATALOGUE_MOTIFS).sort();
  for (const [nom, langue] of [['fr', fr], ['en', en], ['ar', ar]]) {
    assert.deepEqual(Object.keys(langue).sort(), codes, nom);
    for (const code of codes) {
      assert.equal(langue[code].cle_solution, CATALOGUE_MOTIFS[code].solution.cle, `${nom} ${code}`);
      assert.ok(langue[code].libelle.trim() && langue[code].solution.trim(), `${nom} ${code} vide`);
    }
  }
});

test('le français et l’anglais reprennent les textes du catalogue', () => {
  for (const [code, motif] of Object.entries(CATALOGUE_MOTIFS)) {
    for (const [nom, langue] of [['fr', fr], ['en', en]]) {
      assert.equal(langue[code].libelle, typo(motif.libelle[nom]), `${nom} ${code}`);
      assert.equal(langue[code].solution, typo(motif.solution[nom]), `${nom} ${code}`);
    }
  }
});
