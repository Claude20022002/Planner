/**
 * Livrables statiques de la maquette de déplacement (poids, taille, pas de réseau).
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SEANCES_INITIALES } from '../js/deplacement/donnees.js';

const racine = join(dirname(fileURLToPath(import.meta.url)), '..');

const modules = [
  'deplacement.html',
  'deplacement.js',
  'deplacement.css',
  'js/deplacement/donnees.js',
  'js/deplacement/grille.js',
  'js/deplacement/propositions.js',
  'js/deplacement/reparations.js',
  'js/deplacement/epingles.js',
  'js/deplacement/forcage.js',
  'js/deplacement/brouillon.js',
  'js/deplacement/consultation.js',
  'js/deplacement/geste.js',
  'js/deplacement/chrome.js',
];

describe('CU-03 livrables statiques', () => {
  it('page et modules sans http(s) hors SVG', async () => {
    for (const f of modules) {
      const texte = await readFile(join(racine, f), 'utf8');
      const sansSvg = texte.replaceAll('http://www.w3.org/2000/svg', '');
      assert.doesNotMatch(sansSvg, /https?:\/\//, f);
    }
  });

  it('aucun nom réel dans les données', () => {
    const texte = JSON.stringify(SEANCES_INITIALES);
    assert.doesNotMatch(texte, /\b(Dupont|Martin|Fatima|Youssef|Hestim)\b/i);
    assert.match(texte, /Ens\. [A-D]/u);
  });

  it('fichiers de la maquette sous 300 lignes', async () => {
    const codes = [
      ...modules.filter((f) => f !== 'deplacement.html'),
      'tests/deplacement.test.js',
      'tests/deplacement-livrables.test.js',
      'tests/deplacement-mutants.test.js',
    ];
    for (const f of codes) {
      const texte = await readFile(join(racine, f), 'utf8');
      const lignes = texte.split(/\r?\n/).length;
      assert.ok(lignes <= 300, `${f} : ${lignes} lignes`);
    }
  });

  it('poids total des assets sous le plafond EP-19 (200 Ko)', async () => {
    const assets = ['style.css', ...modules];
    let total = 0;
    for (const f of assets) total += (await stat(join(racine, f))).size;
    assert.ok(total < 204_800, `poids ${total} o`);
  });
});
