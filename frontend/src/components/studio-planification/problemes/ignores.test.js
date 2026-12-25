/**
 * Problèmes ignorés (EDT-09 P2, question 9) : aller-retour par le stockage ; un stockage refusé, absent ou abîmé
 * vaut « rien d'ignoré », sans exception ; une clé par compte et par semaine ; la liste reste bornée.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { IGNORES_MAX, basculerIgnore, cleIgnores, ecrireIgnores, lireIgnores } from './ignores.js';

const stockage = () => {
  const m = new Map();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), m };
};
const refuse = { getItem: () => { throw new Error('refusé'); }, setItem: () => { throw new Error('plein'); }, removeItem: () => { throw new Error('refusé'); } };

test('aller-retour, puis « Ne plus ignorer » retire la clé', () => {
  const s = stockage();
  const cle = cleIgnores(7, '2035-01-01');
  assert.equal(ecrireIgnores(cle, basculerIgnore(new Set(), 'conflit_salle:salle:1:2035-01-01'), s), true);
  assert.deepEqual([...lireIgnores(cle, s)], ['conflit_salle:salle:1:2035-01-01']);
  ecrireIgnores(cle, basculerIgnore(lireIgnores(cle, s), 'conflit_salle:salle:1:2035-01-01'), s);
  assert.equal(s.m.has(cle), false);
});

test('stockage refusé, absent ou abîmé : rien d’ignoré, aucune exception', () => {
  assert.deepEqual([...lireIgnores('k', refuse)], []);
  assert.equal(ecrireIgnores('k', new Set(['a']), refuse), false);
  assert.deepEqual([...lireIgnores('k', null)], []);
  assert.equal(ecrireIgnores('k', new Set(['a']), null), false);
  const s = stockage();
  s.setItem('k', '{pas du json');
  assert.deepEqual([...lireIgnores('k', s)], []);
  s.setItem('k', JSON.stringify([1, 'b', { x: 1 }]));
  assert.deepEqual([...lireIgnores('k', s)], ['b']);
});

test('une clé par compte et par semaine ; la liste reste bornée', () => {
  assert.notEqual(cleIgnores(1, '2035-01-01'), cleIgnores(2, '2035-01-01'));
  assert.notEqual(cleIgnores(1, '2035-01-01'), cleIgnores(1, '2035-01-08'));
  const s = stockage();
  ecrireIgnores('k', new Set(Array.from({ length: IGNORES_MAX + 10 }, (_, i) => `p${i}`)), s);
  assert.equal(lireIgnores('k', s).size, IGNORES_MAX);
});
