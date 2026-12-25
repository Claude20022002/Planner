/** Les flèches suivent les colonnes visibles et le sens de lecture du lanceur. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { destinationFleche } from './navigationTuiles.js';

test('les flèches restent dans la rangée et la colonne visibles', () => {
  assert.equal(destinationFleche('ArrowRight', 0, 7, 3, 'ltr'), 1);
  assert.equal(destinationFleche('ArrowRight', 2, 7, 3, 'ltr'), 2);
  assert.equal(destinationFleche('ArrowDown', 0, 7, 3, 'ltr'), 3);
  assert.equal(destinationFleche('ArrowDown', 3, 7, 3, 'ltr'), 3);
  assert.equal(destinationFleche('ArrowDown', 4, 7, 3, 'ltr'), 6);
  assert.equal(destinationFleche('ArrowUp', 6, 7, 3, 'ltr'), 4);
});

test('les flèches horizontales suivent la droite à gauche', () => {
  assert.equal(destinationFleche('ArrowLeft', 0, 7, 6, 'rtl'), 1);
  assert.equal(destinationFleche('ArrowRight', 1, 7, 6, 'rtl'), 0);
  assert.equal(destinationFleche('ArrowRight', 0, 7, 6, 'rtl'), 0);
  assert.equal(destinationFleche('ArrowDown', 0, 7, 6, 'rtl'), 0);
  assert.equal(destinationFleche('ArrowDown', 2, 7, 6, 'rtl'), 6);
  assert.equal(destinationFleche('ArrowDown', 3, 7, 6, 'rtl'), 6);
});

test('en une colonne, seules les flèches verticales déplacent le focus', () => {
  assert.equal(destinationFleche('ArrowLeft', 1, 3, 1, 'ltr'), 1);
  assert.equal(destinationFleche('ArrowRight', 1, 3, 1, 'ltr'), 1);
  assert.equal(destinationFleche('ArrowDown', 1, 3, 1, 'ltr'), 2);
});
