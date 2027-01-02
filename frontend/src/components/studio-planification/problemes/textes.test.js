/**
 * Textes de l'onglet « Problèmes » (EDT-09 P2) : les trois langues ont les mêmes clés (aux formes du pluriel près :
 * deux en anglais, six en arabe), les mêmes variables, aucun texte vide ; chaque section et chaque action rendue par
 * le serveur a son texte.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ORDRE_SECTIONS } from '../../../../../backend/services/planification/problemes/sections.js';
import fr from './textes.fr.js';
import en from './textes.en.js';
import ar from './textes.ar.js';

const FORMES = /_(zero|one|two|few|many|other)$/;
const aplatir = (o, prefixe = '') => Object.entries(o).flatMap(([k, v]) =>
  (typeof v === 'object' ? aplatir(v, `${prefixe}${k}.`) : [[`${prefixe}${k}`, v]]));
const bases = (d) => [...new Set(aplatir(d).map(([k]) => k.replace(FORMES, '')))].sort();
const variables = (texte) => [...texte.matchAll(/{{(\w+)}}/g)].map((m) => m[1]).filter((v) => v !== 'count').sort();

test('mêmes clés dans les trois langues, aucun texte vide', () => {
  for (const [nom, d] of [['en', en], ['ar', ar]]) assert.deepEqual(bases(d), bases(fr), nom);
  for (const [nom, d] of [['fr', fr], ['en', en], ['ar', ar]]) {
    for (const [cle, texte] of aplatir(d)) assert.ok(String(texte).trim(), `${nom} ${cle} vide`);
  }
});

test('chaque clé comptée a ses formes : one et other en français et en anglais, les six en arabe', () => {
  const comptees = aplatir(fr).map(([k]) => k).filter((k) => FORMES.test(k)).map((k) => k.replace(FORMES, ''));
  const presentes = (d) => new Set(aplatir(d).map(([k]) => k));
  for (const base of new Set(comptees)) {
    for (const [nom, d, formes] of [['fr', fr, ['one', 'other']], ['en', en, ['one', 'other']], ['ar', ar, ['zero', 'one', 'two', 'few', 'many', 'other']]]) {
      for (const forme of formes) assert.ok(presentes(d).has(`${base}_${forme}`), `${nom} ${base}_${forme}`);
    }
  }
});

test('mêmes variables d’une langue à l’autre', () => {
  const parBase = (d) => {
    const m = new Map();
    for (const [k, v] of aplatir(d)) {
      const base = k.replace(FORMES, '');
      m.set(base, [...new Set([...(m.get(base) ?? []), ...variables(v)])].sort());
    }
    return m;
  };
  const reference = parBase(fr);
  for (const [nom, d] of [['en', en], ['ar', ar]]) {
    for (const [base, vars] of parBase(d)) assert.deepEqual(vars, reference.get(base), `${nom} ${base}`);
  }
});

test('chaque section et chaque action du serveur a son texte', () => {
  assert.deepEqual(Object.keys(fr.sections).sort(), [...ORDRE_SECTIONS].sort());
  const actions = ['ouvrir_tableau', 'voir_creneaux', 'reajuster', 'choisir_enseignant', 'dedoubler_groupe', 'ouvrir_preparation', 'ouvrir_demande'];
  assert.deepEqual(Object.keys(fr.actions).sort(), actions.sort());
});
