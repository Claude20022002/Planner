// Tests de unSeulEnvoi (EDT-09 E3b) : le second appel pendant un envoi est ignoré, l'état revient après un échec.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { unSeulEnvoi } from './envoiUnique.js';

const differe = () => {
  let finir;
  const promesse = new Promise((resolve, reject) => { finir = { resolve, reject }; });
  return { promesse, finir };
};

test('un second appel pendant l’envoi n’envoie rien, un appel après la fin repart', async () => {
  const drapeau = { current: false };
  const etats = [];
  let envois = 0;
  const { promesse, finir } = differe();
  const envoyer = () => { envois += 1; return promesse; };
  const premier = unSeulEnvoi(drapeau, envoyer, (v) => etats.push(v));
  assert.equal(await unSeulEnvoi(drapeau, envoyer), false);
  assert.equal(envois, 1);
  finir.resolve();
  assert.equal(await premier, true);
  assert.deepEqual(etats, [true, false]);
  assert.equal(await unSeulEnvoi(drapeau, () => { envois += 1; }), true);
  assert.equal(envois, 2);
});

test('après un échec, le drapeau et l’état reviennent, et l’erreur remonte', async () => {
  const drapeau = { current: false };
  const etats = [];
  await assert.rejects(unSeulEnvoi(drapeau, async () => { throw new Error('refus'); }, (v) => etats.push(v)), /refus/);
  assert.equal(drapeau.current, false);
  assert.deepEqual(etats, [true, false]);
});
