/**
 * Textes du tableau du jour (EDT-09 P1) : français, anglais et arabe portent les mêmes clés, aucun texte vide, les
 * mêmes variables dans chaque phrase (RI-28), un nom pour chaque regroupement et un mot pour chaque verdict.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fr from './tableau.fr.js';
import en from './tableau.en.js';
import ar from './tableau.ar.js';
import { REGROUPEMENTS } from '../../components/studio-planification/tableau/regroupements.js';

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

test('chaque regroupement a son nom, chaque verdict son mot', () => {
  const verdicts = ['possible', 'possible_mais', 'impossible', 'actuel', 'calcul', 'horsLigne'];
  for (const langue of [fr, en, ar]) {
    assert.deepEqual(Object.keys(langue.regrouper).filter((k) => k !== 'titre').sort(), [...REGROUPEMENTS].sort());
    assert.deepEqual(Object.keys(langue.verdict).sort(), [...verdicts].sort());
  }
});
