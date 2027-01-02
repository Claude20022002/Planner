/**
 * Recherche et ignorés de l'onglet « Problèmes » (EDT-09 P2) : recherche sans casse ni accents, ignorés en bas de
 * leur section, sections vides retirées, compte de l'onglet sans les ignorés, lien de la ligne = première
 * correction qui a un geste.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compteOnglet, filtrerSections, normaliser, premiereCorrection } from './filtre.js';

const probleme = (id, titre, gravite = 'bloquant') => ({ id, titre, gravite, corrections: [] });
const SECTIONS = [
  { cle: 'seances_en_conflit', problemes: [probleme('a', 'Salle Bêta prise deux fois'), probleme('b', 'Groupe L2 TD1')] },
  { cle: 'demandes_report', problemes: [probleme('c', 'Ada Valmont demande un report', 'a_savoir')] },
];
const texteDe = (p) => p.titre;

test('la recherche ignore la casse et les accents ; une section sans résultat disparaît', () => {
  assert.equal(normaliser('  Bêta Été '), 'beta ete');
  const vues = filtrerSections(SECTIONS, { recherche: 'BETA', texteDe });
  assert.deepEqual(vues.map((s) => s.cle), ['seances_en_conflit']);
  assert.deepEqual(vues[0].problemes.map((p) => p.id), ['a']);
  assert.deepEqual(filtrerSections(SECTIONS, { recherche: 'introuvable', texteDe }), []);
});

test('un problème ignoré reste dans sa section, en bas, marqué', () => {
  const [conflits] = filtrerSections(SECTIONS, { ignores: new Set(['a']), texteDe });
  assert.deepEqual(conflits.problemes.map((p) => [p.id, p.ignore]), [['b', false], ['a', true]]);
});

test('le compte de l’onglet ne compte pas les ignorés', () => {
  assert.deepEqual(compteOnglet(SECTIONS), { problemes: 3, bloquants: 2 });
  assert.deepEqual(compteOnglet(SECTIONS, new Set(['a', 'c'])), { problemes: 1, bloquants: 1 });
});

test('le lien de la ligne est la première correction qui a un geste', () => {
  const p = { corrections: [{ action: 'reajuster', cible: {} }, { action: 'ouvrir_tableau', cible: {} }] };
  assert.equal(premiereCorrection(p, { ouvrir_tableau: () => {} }).action, 'ouvrir_tableau');
  assert.equal(premiereCorrection(p, {}), null);
  assert.equal(premiereCorrection(p, { reajuster: 'pas une fonction' }), null);
});
