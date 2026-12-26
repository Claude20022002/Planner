/** Séance qui n'a pas lieu à sa date : même règle et même gris pour `annule` et `a_reprogrammer`. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { findSpotlight, nAPasLieu } from './session.js';
import { ds } from '../design-system/tokens.js';

test('nAPasLieu : reportée sans date connue, pas une séance déplacée ni active', () => {
  for (const status of ['annule', 'a_reprogrammer']) assert.equal(nAPasLieu({ status }), true, status);
  for (const status of ['planifie', 'confirme', 'reporte', 'realise']) assert.equal(nAPasLieu({ status }), false, status);
  assert.equal(nAPasLieu(null), false);
});

test('une séance reportée n\'est jamais la prochaine', () => {
  const seance = (id, debut, fin, status) => ({ id, status, start: new Date(2027, 2, 2, debut), end: new Date(2027, 2, 2, fin) });
  const suivante = seance(2, 11, 13, 'confirme');
  for (const status of ['annule', 'a_reprogrammer']) {
    const vedette = findSpotlight([seance(1, 9, 10, status), suivante], new Date(2027, 2, 2, 8, 30));
    assert.equal(vedette?.session, suivante, status);
  }
});

test('les deux statuts ont la même pastille, ni rouge ni orange', () => {
  const { annule, a_reprogrammer: sansDate, reporte } = ds.status;
  for (const jeton of ['bureau', 'bureauBg', 'board']) assert.equal(annule[jeton], sansDate[jeton]);
  assert.notEqual(annule.bureau, reporte.bureau);
  assert.notEqual(annule.board, ds.board.cancelled);
});
