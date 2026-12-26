/**
 * Préférences du tableau du jour (EDT-09 P1, pas 5 et 6) : une clé par personne, aide vue seulement si vraie,
 * valeurs inconnues ou hors bornes ramenées au défaut, stockage absent, illisible ou qui refuse l'écriture sans erreur.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cleDesPreferences, ecrirePreferences, lirePreferences } from './usePreferencesTableau.js';

const stockageEssai = (depart = {}) => {
  const valeurs = new Map(Object.entries(depart));
  return { getItem: (c) => valeurs.get(c) ?? null, setItem: (c, v) => valeurs.set(c, String(v)), valeurs };
};

test('une clé par personne', () => {
  assert.equal(cleDesPreferences(42), 'planner.studio.tableau.42');
  assert.equal(cleDesPreferences(undefined), 'planner.studio.tableau');
});

test('rien de retenu : les valeurs de départ, sinon Salles à 100 %', () => {
  assert.deepEqual(lirePreferences(stockageEssai(), 'k'), { regroupement: 'salles', zoom: 1, aideVue: false });
  assert.deepEqual(lirePreferences(null, 'k', { regroupement: 'groupes', zoom: 0.75 }), { regroupement: 'groupes', zoom: 0.75, aideVue: false });
  assert.deepEqual(lirePreferences(stockageEssai(), 'k', { regroupement: 'inconnu', zoom: 9 }), { regroupement: 'salles', zoom: 1.25, aideVue: false });
});

test('écrit puis relu ; chaque personne a les siennes', () => {
  const s = stockageEssai();
  assert.equal(ecrirePreferences(s, cleDesPreferences(1), { regroupement: 'enseignants', zoom: 1.25, aideVue: true }), true);
  assert.deepEqual(lirePreferences(s, cleDesPreferences(1)), { regroupement: 'enseignants', zoom: 1.25, aideVue: true });
  assert.deepEqual(lirePreferences(s, cleDesPreferences(2)), { regroupement: 'salles', zoom: 1, aideVue: false });
});

test('valeur illisible, inconnue ou hors bornes : le défaut, champ par champ', () => {
  assert.deepEqual(lirePreferences(stockageEssai({ k: '{pas du json' }), 'k'), { regroupement: 'salles', zoom: 1, aideVue: false });
  assert.deepEqual(lirePreferences(stockageEssai({ k: '"texte"' }), 'k'), { regroupement: 'salles', zoom: 1, aideVue: false });
  assert.deepEqual(lirePreferences(stockageEssai({ k: '{"regroupement":"x","zoom":0.1}' }), 'k'), { regroupement: 'salles', zoom: 0.75, aideVue: false });
  assert.deepEqual(lirePreferences(stockageEssai({ k: '{"regroupement":"groupes","zoom":"1","aideVue":"oui"}' }), 'k'), { regroupement: 'groupes', zoom: 1, aideVue: false });
});

test('un stockage qui refuse ou qui lève : aucune erreur', () => {
  const refuse = { getItem: () => { throw new Error('refus'); }, setItem: () => { throw new Error('plein'); } };
  assert.deepEqual(lirePreferences(refuse, 'k'), { regroupement: 'salles', zoom: 1, aideVue: false });
  assert.equal(ecrirePreferences(refuse, 'k', { regroupement: 'salles', zoom: 1, aideVue: false }), false);
});
