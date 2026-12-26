/** Textes de QJE-14c : mêmes clés dans les trois langues, aucun texte vide, mêmes variables. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fr from './questionnaires.fr.js';
import en from './questionnaires.en.js';
import ar from './questionnaires.ar.js';

const textes = (objet, prefixe = '') => Object.entries(objet).flatMap(([k, v]) => (typeof v === 'object' ? textes(v, `${prefixe}${k}.`) : [[`${prefixe}${k}`, v]]));
const sansPluriel = (cle) => cle.replace(/_(zero|one|two|few|many|other)$/, '');
const cles = (langue) => [...new Set(textes(langue).map(([c]) => sansPluriel(c)))].sort();
const variables = (texte) => [...texte.matchAll(/\{\{(\w+)\}\}/g)].map((m) => m[1]).filter((v) => v !== 'count').sort();

test('mêmes textes en français, en anglais et en arabe', () => {
  assert.deepEqual(cles(en), cles(fr));
  assert.deepEqual(cles(ar), cles(fr));
  for (const langue of [fr, en, ar]) for (const [cle, texte] of textes(langue)) assert.ok(texte.trim(), cle);
});

test('chaque traduction garde les variables du français', () => {
  const attendues = new Map(textes(fr).map(([c, v]) => [sansPluriel(c), variables(v)]));
  for (const langue of [en, ar]) for (const [cle, texte] of textes(langue)) assert.deepEqual(variables(texte), attendues.get(sansPluriel(cle)), cle);
});
