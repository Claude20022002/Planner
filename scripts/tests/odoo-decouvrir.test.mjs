// Tests de scripts/odoo-decouvrir.mjs avec un faux Odoo (JSON-RPC) : lecture seule, aucun réseau.
// Lancement : node --test scripts/tests/odoo-decouvrir.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { creerClient, decouvrir } from '../odoo-decouvrir.mjs';

const fauxOdoo = (appels = []) => async (url, { body }) => {
  const { params } = JSON.parse(body);
  appels.push(params);
  const { service, method, args } = params;
  const ok = (result) => ({ json: async () => ({ result }) });
  if (service === 'common' && method === 'version') return ok({ server_version: '17.0' });
  if (service === 'common' && method === 'authenticate') return ok(args[2] === 'bonne-cle' ? 7 : false);
  const [, , , modele, methode] = args;
  if (modele === 'ir.module.module') return ok([{ name: 'calendar', shortdesc: 'Calendar' }]);
  if (modele === 'ir.model') return ok([{ model: 'op.session', name: 'Session' }]);
  if (methode === 'fields_get') return ok({ name: { string: 'Nom', type: 'char' } });
  if (methode === 'search_count') return ok(12);
  return ok([]);
};
const acces = (cle) => ({ url: 'https://odoo.example.org', db: 'demo', login: 'lecteur', cle });

test('rapport de découverte : version, modules, modèles candidats', async () => {
  const c = creerClient(acces('bonne-cle'), fauxOdoo());
  const r = await decouvrir(c);
  assert.equal(r.version.server_version, '17.0');
  assert.deepEqual(r.modulesInstalles, ['calendar (Calendar)']);
  assert.deepEqual(r.modelesCandidats, ['op.session (Session)']);
});

test('un modèle demandé rend ses champs et son nombre d\'enregistrements, sans échantillon par défaut', async () => {
  const c = creerClient(acces('bonne-cle'), fauxOdoo());
  const r = await decouvrir(c, { modeles: ['op.session'] });
  assert.equal(r.modeles['op.session'].enregistrements, 12);
  assert.equal(r.modeles['op.session'].champs.name.type, 'char');
  assert.equal(r.modeles['op.session'].echantillon, undefined);
});

test('une clé refusée arrête tout', async () => {
  await assert.rejects(decouvrir(creerClient(acces('mauvaise'), fauxOdoo())), /Connexion refusée/);
});

test('aucune méthode d\'écriture ne peut partir', async () => {
  const appels = [];
  const c = creerClient(acces('bonne-cle'), fauxOdoo(appels));
  await c.connecter();
  for (const m of ['create', 'write', 'unlink', 'execute']) assert.throws(() => c.lire('res.partner', m), /refusée/);
  assert.equal(appels.length, 1);
});
