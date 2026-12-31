/** Envoi des réponses d'une épreuve : une réponse refusée reste en attente sans bloquer les autres ; une coupure les garde toutes. */
import assert from 'node:assert/strict';
import { after, before, beforeEach, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

let vite;
let hook;
let api;
let envois;
let echecs;

before(async () => {
  vite = await createServer({ root: fileURLToPath(new URL('../../../../', import.meta.url)), configFile: false, server: { middlewareMode: true, watch: null, ws: false }, optimizeDeps: { noDiscovery: true, include: [] }, esbuild: { jsx: 'automatic' } });
  ({ default: hook } = await vite.ssrLoadModule('/src/components/studio/joueur/useEpreuve.js'));
  ({ passationAPI: api } = await vite.ssrLoadModule('/src/services/studioApi.js'));
});
after(async () => vite?.close());

const COPIE = { statut: 'rendue', maintenant: '2027-01-12T18:00:00.000Z', session: { navigation: 'libre' }, questions: [] };

beforeEach(() => {
  envois = [];
  echecs = new Map();
  api.repondre = async (_id, idq, corps) => {
    envois.push([idq, corps.reponse]);
    if (echecs.has(idq)) throw echecs.get(idq);
    return { enregistre: true, echeance: null };
  };
  api.rendre = async () => COPIE;
});

/** Le crochet tel qu'au premier rendu, avec trois réponses en attente. */
const epreuve = () => {
  let etat;
  const Sonde = () => {
    etat = hook(7);
    return null;
  };
  renderToStaticMarkup(h(Sonde));
  for (const [idq, reponse] of [[1, 'a'], [2, 'b'], [3, 'c']]) etat.repondre(idq, reponse);
  return etat;
};
const TOUTES = [[1, 'a'], [2, 'b'], [3, 'c']];
const refus = (status) => Object.assign(new Error('refus'), { response: { status, data: {} } });

for (const status of [400, 413]) {
  test(`réponse refusée (${status}) : les suivantes partent, elle seule est retentée`, async () => {
    const etat = epreuve();
    echecs.set(1, refus(status));
    await etat.rendre();
    assert.deepEqual(envois, TOUTES);
    envois = [];
    echecs.clear();
    await etat.rendre();
    assert.deepEqual(envois, [[1, 'a']]);
  });
}

test('coupure du réseau : l’envoi s’arrête et tout reste en attente', async () => {
  const etat = epreuve();
  echecs.set(1, new Error('réseau'));
  await etat.rendre();
  assert.deepEqual(envois, [[1, 'a']]);
  envois = [];
  echecs.clear();
  await etat.rendre();
  assert.deepEqual(envois, TOUTES);
});
