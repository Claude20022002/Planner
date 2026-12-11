// Vérifie la section Bibliothèque produite par la navigation réelle du site.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { compileFunction } from 'node:vm';
import { build } from 'esbuild';

test('l’ouverture et le droit du compte déterminent les entrées Bibliothèque', async () => {
  // Compile la navigation JSX pour Node, sans démarrer le serveur de développement.
  const { outputFiles } = await build({
    entryPoints: [fileURLToPath(new URL('./navigation.jsx', import.meta.url))],
    bundle: true,
    format: 'cjs',
    jsx: 'automatic',
    packages: 'external',
    platform: 'node',
    write: false,
  });
  const module = { exports: {} };
  const charger = compileFunction(outputFiles[0].text, ['require', 'module', 'exports']);
  const importer = createRequire(import.meta.url);
  // Les icônes sont hors du contrat de navigation vérifié ici.
  const icones = new Proxy({}, { get: () => () => null });
  charger((nom) => nom === '@mui/icons-material' ? icones : importer(nom), module, module.exports);
  const { navigationFor } = module.exports;
  const lecture = '/bibliotheque/liens';
  const gestion = '/gestion/liens-ecole';
  const droit = 'bibliotheque.liens.ecrire';
  const chemins = (user) => navigationFor(user).flatMap(({ items }) => items.map(({ path }) => path))
    .filter((path) => path === lecture || path === gestion);

  assert.deepEqual(chemins({ role: 'admin', droits: [droit] }), []);
  assert.deepEqual(chemins({ role: 'admin', bibliotheque_active: false, droits: [droit] }), []);
  assert.deepEqual(chemins({ role: 'admin', bibliotheque_active: true, droits: [] }), [lecture]);
  assert.deepEqual(chemins({ role: 'admin', bibliotheque_active: true, droits: [droit] }), [lecture, gestion]);
});
