// Régression EXP : le site garde Vite au moins 7.3.8 et nginx 1.30.9-alpine.
// Lancement : node --test scripts/tests/nginx-vite-versions.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const racine = new URL('../../', import.meta.url);
const lire = (chemin) => readFileSync(new URL(chemin, racine), 'utf8');

const versionVite = (texte) => {
  const n = texte.split('.').map(Number);
  return n[0] * 1_000_000 + n[1] * 1_000 + n[2];
};

test('le verrou du site installe vite 7.3.8 ou plus, plage ^7.1.7 inchangée', () => {
  const paquet = JSON.parse(lire('frontend/package.json'));
  const verrou = JSON.parse(lire('frontend/package-lock.json'));
  assert.equal(paquet.devDependencies.vite, '^7.1.7');
  const installee = verrou.packages['node_modules/vite']?.version;
  assert.ok(installee, 'vite absent du verrou');
  assert.ok(
    versionVite(installee) >= versionVite('7.3.8'),
    `vite ${installee} est sous 7.3.8`,
  );
});

test('l’image du site part de nginx:1.30.9-alpine, plus de 1.27', () => {
  const dockerfile = lire('frontend/Dockerfile');
  assert.match(dockerfile, /^FROM nginx:1\.30\.9-alpine\r?$/m);
  assert.doesNotMatch(dockerfile, /nginx:1\.27/);
});
