// Affichage localisé des décimaux du serveur et retour d'une saisie au format du contrat.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { decimalMaquette, formaterNombreEvaluation } from './nombres.js';

test('en français, retire les zéros superflus et garde deux décimales pour les moyennes', () => {
  assert.equal(formaterNombreEvaluation('1.000000', 'fr'), '1');
  assert.equal(formaterNombreEvaluation('1.500000', 'fr'), '1,5');
  assert.equal(formaterNombreEvaluation('10.00', 'fr', { moyenne: true }), '10,00');
  assert.equal(formaterNombreEvaluation('1000.500000', 'fr', { saisie: true }), '1000,5');
  assert.equal(decimalMaquette('1000,5'), '1000.5');
});

test('en anglais, garde le point décimal et la précision des valeurs configurées', () => {
  assert.equal(formaterNombreEvaluation('20.000000', 'en'), '20');
  assert.equal(formaterNombreEvaluation('1.123456', 'en'), '1.123456');
  assert.equal(formaterNombreEvaluation('0.00', 'en', { moyenne: true }), '0.00');
  assert.equal(formaterNombreEvaluation('', 'en', { saisie: true }), '');
  assert.equal(decimalMaquette('1.500'), '1.500');
});
