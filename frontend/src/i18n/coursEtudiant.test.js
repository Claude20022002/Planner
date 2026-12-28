/** Textes du cours de l'étudiant (COU-16, lot 3) : mêmes clés et mêmes valeurs insérées en français, en anglais et en arabe ; pluriels complets. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import ar from './coursEtudiant.ar.js';
import en from './coursEtudiant.en.js';
import fr from './coursEtudiant.fr.js';

const aplatir = (objet, prefixe = '') => Object.entries(objet).flatMap(([cle, v]) => (typeof v === 'object' ? aplatir(v, `${prefixe}${cle}.`) : [[`${prefixe}${cle}`, v]]));
const PLURIEL = /_(zero|one|two|few|many|other)$/;
const cles = (langue) => [...new Set(aplatir(langue).map(([c]) => c.replace(PLURIEL, '')))].sort();
const valeurs = (texte) => [...texte.matchAll(/\{\{(\w+)\}\}/g)].map((m) => m[1]).filter((v) => v !== 'count').sort().join();

test('mêmes clés, aucun texte vide', () => {
  assert.deepEqual(cles(en), cles(fr));
  assert.deepEqual(cles(ar), cles(fr));
  for (const langue of [fr, en, ar]) for (const [cle, texte] of aplatir(langue)) assert.ok(texte.trim(), cle);
});

test('mêmes valeurs insérées', () => {
  const parCle = (langue) => new Map(aplatir(langue).map(([c, v]) => [c.replace(PLURIEL, ''), valeurs(v)]));
  for (const langue of [en, ar]) for (const [cle, v] of parCle(langue)) assert.equal(v, parCle(fr).get(cle), cle);
});

test('chaque pluriel a les formes de sa langue', () => {
  for (const [langue, code] of [[fr, 'fr'], [en, 'en'], [ar, 'ar']]) {
    const plats = new Map(aplatir(langue));
    const formes = new Intl.PluralRules(code).resolvedOptions().pluralCategories.filter((f) => code !== 'fr' || f !== 'many');
    for (const cle of new Set([...plats.keys()].filter((c) => PLURIEL.test(c)).map((c) => c.replace(PLURIEL, '')))) {
      for (const forme of formes) assert.ok(plats.has(`${cle}_${forme}`), `${code} ${cle}_${forme}`);
    }
  }
});
