/**
 * Empaquetage, schéma, synthetic, absence de chiffres en dur dans le JS applicatif.
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { genererDonneesFactices } from '../outils/donnees-factices.mjs';
import { empaqueterObjet } from '../outils/empaqueter.mjs';

const racine = join(dirname(fileURLToPath(import.meta.url)), '..');

describe('donnees fictives', () => {
  it('produit summary.v1 avec 10000 runs et synthetic', () => {
    const s = genererDonneesFactices();
    assert.equal(s.schema_version, 'summary.v1');
    assert.equal(s.synthetic, true);
    assert.equal(s.runs.length, 10_000);
    assert.ok(Array.isArray(s.aggregates));
    assert.ok(Array.isArray(s.fits));
    assert.ok(s.score?.total);
    assert.ok(s.gate?.status);
  });
});

describe('empaqueterObjet', () => {
  it('écrit window.__SUMMARY__', () => {
    const s = genererDonneesFactices();
    const js = empaqueterObjet(s);
    assert.match(js, /^\/\* généré/);
    assert.match(js, /window\.__SUMMARY__ = \{/);
    assert.ok(js.includes('"synthetic":true'));
  });
  it('refuse un mauvais schéma', () => {
    assert.throws(() => empaqueterObjet({ schema_version: 'x' }));
  });
});

describe('pas de CDN ni chiffres en dur', () => {
  it('index/html/css/js sans http(s) chargé', async () => {
    const fichiers = [
      'index.html',
      'style.css',
      'app.js',
      'js/format.js',
      'js/filtres.js',
      'js/i18n.js',
      'js/svg.js',
      'js/score.js',
    ];
    const vues = await readdir(join(racine, 'js/vues'));
    for (const v of vues) fichiers.push(`js/vues/${v}`);

    for (const f of fichiers) {
      const texte = await readFile(join(racine, f), 'utf8');
      assert.doesNotMatch(
        texte,
        /(?:src|href)\s*=\s*["']https?:\/\//i,
        `${f} charge une URL distante`,
      );
      assert.doesNotMatch(
        texte,
        /fonts\.googleapis|cdn\.|unpkg\.|jsdelivr/i,
        `${f} référence un CDN`,
      );
    }
  });

  it('aucun score / gap / temps magique dans app.js', async () => {
    const app = await readFile(join(racine, 'app.js'), 'utf8');
    assert.doesNotMatch(app, /score\s*[:=]\s*\d{2,}/);
    assert.doesNotMatch(app, /gap\s*[:=]\s*\d+\.\d+/);
  });
});
