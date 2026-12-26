/**
 * Largeur : à 390 px rien ne doit forcer un défilement horizontal (CSS de garde).
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const racine = join(dirname(fileURLToPath(import.meta.url)), '..');

describe('largeur 390', () => {
  it('CSS coupe le débordement horizontal', async () => {
    const css = await readFile(join(racine, 'style.css'), 'utf8');
    assert.match(css, /overflow-x:\s*clip/);
    assert.match(css, /max-width:\s*100%/);
  });

  it('grille desktop seulement au-delà de 960 (pas de largeur imposée sur mobile)', async () => {
    const css = await readFile(join(racine, 'style.css'), 'utf8');
    assert.match(css, /@media \(min-width: 960px\)/);
    assert.match(css, /overflow-x:\s*clip/);
  });
});
