/**
 * Lien mailto: du référent (MOB-21 B3) : tous les @ restent en clair, les autres
 * caractères spéciaux restent encodés. Lancé par `npm run test:unit`.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lienCourriel } from './lienCourriel.js';

test('a@b.fr donne mailto:a@b.fr', () => {
  assert.equal(lienCourriel('a@b.fr'), 'mailto:a@b.fr');
});

test('une adresse à deux @ garde ses deux @ en clair', () => {
  const lien = lienCourriel('"x@y"@b.fr');
  assert.equal(lien, 'mailto:%22x@y%22@b.fr');
  assert.equal([...lien].filter((c) => c === '@').length, 2);
  assert.equal(lien.includes('%40'), false);
});

test('a@b.fr&body=x garde &, ? et = encodés', () => {
  const lien = lienCourriel('a@b.fr&body=x');
  assert.equal(lien, 'mailto:a@b.fr%26body%3Dx');
  assert.equal(lien.includes('&'), false);
  assert.equal(lien.includes('='), false);
});

test('a@b.fr?cc=z garde &, ? et = encodés', () => {
  const lien = lienCourriel('a@b.fr?cc=z');
  assert.equal(lien, 'mailto:a@b.fr%3Fcc%3Dz');
  assert.equal(lien.includes('?'), false);
  assert.equal(lien.includes('='), false);
});
