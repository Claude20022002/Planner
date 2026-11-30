// Vérifie les images décoratives et leurs dimensions dans la vitrine statique bilingue.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFile } = require('node:fs/promises');
const { resolve } = require('node:path');

const racine = resolve(__dirname, '../dist');
const placements = [
  { page: '', pose: 'eleve-assis', copies: 1 },
  { page: 'applications/emploi-du-temps', pose: 'enseignant-montrer', copies: 1 },
  { page: 'comparer', pose: 'administration-montrer', copies: 2 },
];

for (const langue of ['fr', 'en']) {
  test(`les personnages sont présents dans les pages construites en ${langue}`, async () => {
    for (const { page, pose, copies } of placements) {
      const html = await readFile(resolve(racine, langue, page, 'index.html'), 'utf8');
      const images = html.match(/<img\b[^>]*\bdata-personnage="[^"]+"[^>]*>/g) ?? [];
      assert.equal(images.length, copies, pose);
      for (const image of images) {
        assert.ok(image.includes(`src="/personnages/${pose}.webp"`));
        assert.match(image, /\balt=""/);
        assert.match(image, /\bwidth="[1-9]\d*"/);
        assert.match(image, /\bheight="[1-9]\d*"/);
      }
      const webp = await readFile(resolve(racine, 'personnages', `${pose}.webp`));
      assert.equal(webp.toString('ascii', 8, 12), 'WEBP');
    }
  });
}
