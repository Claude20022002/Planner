/** Points à vérifier d'un devoir (COU-17) : reprise du dernier devoir, saisie gardée, refus nommés, textes des trois langues. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import ar from '../../i18n/pointsAVerifier.ar.js';
import en from '../../i18n/pointsAVerifier.en.js';
import fr from '../../i18n/pointsAVerifier.fr.js';
import { POINTS_A_VERIFIER_ACTIFS } from '../../../../shared/fonctions.js';
import { cleRefusPoints, pointsFermes, pointsRestants, pointsVides, suitePoints } from './points.js';

const erreur = (status, code) => ({ status, response: { data: { code } } });
const suite = (...actions) => actions.reduce(suitePoints, pointsVides);
const derniers = (classe, ...points) => ({ type: 'derniers', classe, points });

test('la fonction est livrée éteinte', () => {
  assert.equal(POINTS_A_VERIFIER_ACTIFS, false);
});

test('les points du dernier devoir remplissent le formulaire ; une autre classe les retire', () => {
  const repris = suite({ type: 'classe' }, derniers('1:2', 'Mon nom est écrit'));
  assert.deepEqual([repris.lignes, repris.repris, repris.touche], [['Mon nom est écrit'], '1:2', false]);
  const autre = suitePoints(repris, { type: 'classe' });
  assert.deepEqual([autre.lignes, autre.repris], [[], '']);
});

test('une saisie commencée n’est jamais remplacée', () => {
  const saisie = suite({ type: 'saisie', lignes: ['Le mien'] }, { type: 'classe' }, derniers('1:2', 'Un ancien'));
  assert.deepEqual(saisie.lignes, ['Le mien']);
  // Tout retirer est aussi une saisie
  assert.deepEqual(suite(derniers('1:2', 'A'), { type: 'saisie', lignes: [] }, derniers('1:2', 'A')).lignes, []);
});

test('un refus reste jusqu’à la saisie suivante ; après l’envoi, tout repart de zéro sauf la fermeture', () => {
  const refuse = suite({ type: 'saisie', lignes: ['A'] }, { type: 'refus' });
  assert.deepEqual([refuse.refus, refuse.lignes], [true, ['A']]);
  assert.equal(suitePoints(refuse, { type: 'saisie', lignes: [] }).refus, false);
  assert.deepEqual(suitePoints(refuse, { type: 'envoye' }), pointsVides);
  assert.equal(suite({ type: 'fermes' }, { type: 'envoye' }).ouverts, false);
});

test('chaque point se coche ; un point corrigé redevient à cocher', () => {
  assert.equal(pointsRestants([], []), 0);
  assert.equal(pointsRestants(['A', 'B'], ['A']), 1);
  assert.equal(pointsRestants(['A', 'B'], ['B', 'A']), 0);
  assert.equal(pointsRestants(['A corrigé', 'B'], ['A', 'B']), 1);
});

test('chaque refus a son texte, sans code HTTP', () => {
  assert.equal(cleRefusPoints(erreur(503, 'POINTS_A_VERIFIER_FERMES')), 'fermes');
  assert.equal(cleRefusPoints(erreur(400, 'POINT_AJOUTE')), 'changes');
  for (const e of [erreur(500), erreur(503), { status: 0 }, undefined]) assert.equal(cleRefusPoints(e), 'nonConfirmes');
  assert.equal(pointsFermes(erreur(503, 'DEVOIRS_FICHIER_FERMES')), false);
  for (const langue of [fr, en, ar]) for (const cle of ['fermes', 'changes', 'nonConfirmes', 'refuses']) assert.ok(langue[cle] && !/\d/.test(langue[cle]), cle);
});

test('français, anglais et arabe : mêmes clés, mêmes valeurs insérées, pluriels complets', () => {
  const PLURIEL = /_(zero|one|two|few|many|other)$/;
  const cles = (langue) => [...new Set(Object.keys(langue).map((c) => c.replace(PLURIEL, '')))].sort();
  const valeurs = (texte) => [...texte.matchAll(/\{\{(\w+)\}\}/g)].map((m) => m[1]).filter((v) => v !== 'count').join();
  for (const [code, langue] of [['en', en], ['ar', ar], ['fr', fr]]) {
    assert.deepEqual(cles(langue), cles(fr));
    for (const [cle, texte] of Object.entries(langue)) {
      assert.ok(texte.trim(), cle);
      assert.equal(valeurs(texte), valeurs(fr[cle] ?? fr[cle.replace(PLURIEL, '_other')]), cle);
    }
    const formes = new Intl.PluralRules(code).resolvedOptions().pluralCategories.filter((f) => code !== 'fr' || f !== 'many');
    for (const forme of formes) assert.ok(langue[`restants_${forme}`], `${code} ${forme}`);
  }
});
