/**
 * Textes du studio (EDT-09 E2) : français, anglais et arabe portent les mêmes clés, aucun texte vide, les mêmes
 * variables dans chaque phrase, et un mot pour chaque statut de séance du modèle (RI-28).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fr from './studioPlanification.fr.js';
import en from './studioPlanification.en.js';
import ar from './studioPlanification.ar.js';

const feuilles = (o, chemin = '') => Object.entries(o).flatMap(([k, v]) =>
  (typeof v === 'object' ? feuilles(v, `${chemin}${k}.`) : [[`${chemin}${k}`, v]]));
const variables = (texte) => [...texte.matchAll(/{{(\w+)}}/g)].map((m) => m[1]).sort();

test('mêmes clés, aucun texte vide, mêmes variables', () => {
  const reference = new Map(feuilles(fr));
  for (const [nom, langue] of [['en', en], ['ar', ar]]) {
    const ici = new Map(feuilles(langue));
    assert.deepEqual([...ici.keys()].sort(), [...reference.keys()].sort(), nom);
    for (const [cle, texte] of ici) {
      assert.ok(texte.trim(), `${nom} ${cle} vide`);
      assert.deepEqual(variables(texte), variables(reference.get(cle)), `${nom} ${cle}`);
    }
  }
});

test('chaque statut de séance a son mot', () => {
  const statuts = ['planifie', 'confirme', 'annule', 'reporte', 'realise', 'a_reprogrammer'];
  for (const langue of [fr, en, ar]) assert.deepEqual(Object.keys(langue.seance.statut).sort(), [...statuts].sort());
});
