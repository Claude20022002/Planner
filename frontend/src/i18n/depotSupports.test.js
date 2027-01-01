/** Textes du dépôt de supports (COU-21) : mêmes clés en français, anglais et arabe. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import ar from './depotSupports.ar.js';
import en from './depotSupports.en.js';
import fr from './depotSupports.fr.js';

const cles = (langue) => Object.keys(langue).sort();
const valeurs = (texte) => [...texte.matchAll(/\{\{(\w+)\}\}/g)].map((m) => m[1]).sort().join();

test('mêmes clés, aucun texte vide', () => {
  assert.deepEqual(cles(en), cles(fr));
  assert.deepEqual(cles(ar), cles(fr));
  for (const langue of [fr, en, ar]) for (const [cle, texte] of Object.entries(langue)) assert.ok(String(texte).trim(), cle);
});

test('mêmes valeurs insérées', () => {
  for (const langue of [en, ar]) {
    for (const cle of cles(fr)) assert.equal(valeurs(langue[cle]), valeurs(fr[cle]), cle);
  }
});
