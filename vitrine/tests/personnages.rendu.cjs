// VIT-29b : les personnages 3D ne sont plus dans les pages construites.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');

const racine = resolve(__dirname, '../dist');
const pages = ['', 'comparer', 'applications/emploi-du-temps'];

for (const langue of ['fr', 'en']) {
  test(`les personnages sont absents des pages construites en ${langue}`, () => {
    for (const page of pages) {
      const html = readFileSync(resolve(racine, langue, page, 'index.html'), 'utf8');
      assert.equal(html.includes('data-personnage'), false, page);
      assert.equal(html.includes('/personnages/'), false, page);
    }
  });
}
