/** Date proposée à la réouverture d'un quiz fait seul. Lancé par `npm run test:unit`. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { finAProposer, versInstant } from './passationSeul.js';

const maintenant = new Date('2027-01-12T18:00:00Z');

test('une date encore à venir est proposée, et redonne le même instant', () => {
  const champ = finAProposer({ fermeture: '2027-01-20T10:30:00.000Z' }, maintenant);
  assert.match(champ, /^2027-01-\d{2}T\d{2}:30$/);
  assert.equal(versInstant(champ), '2027-01-20T10:30:00.000Z');
});

test('date passée ou absente : champ vide, qui veut dire « sans date »', () => {
  assert.equal(finAProposer({ fermeture: '2027-01-12T17:59:00Z' }, maintenant), '');
  assert.equal(finAProposer({ fermeture: null }, maintenant), '');
  assert.equal(versInstant(''), null);
});
