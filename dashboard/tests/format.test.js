/**
 * Tests format : null → « — », jamais 0 forcé.
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { fmtNombre, fmtIc, fmtSecondes, fmtTexte } from '../js/format.js';

describe('fmtNombre', () => {
  it('affiche — pour null', () => {
    assert.equal(fmtNombre(null), '—');
    assert.equal(fmtNombre(undefined), '—');
  });
  it('conserve un zéro réel', () => {
    assert.equal(fmtNombre(0), '0');
  });
});

describe('fmtIc', () => {
  it('affiche — si value null', () => {
    assert.equal(fmtIc({ value: null, lo: null, hi: null, n: 0 }), '—');
  });
});

describe('fmtSecondes / fmtTexte', () => {
  it('null → —', () => {
    assert.equal(fmtSecondes(null), '—');
    assert.equal(fmtTexte(null), '—');
  });
});
