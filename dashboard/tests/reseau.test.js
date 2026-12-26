/**
 * Vérifie qu'aucun module du dashboard n'initie un fetch / XHR.
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const racine = join(dirname(fileURLToPath(import.meta.url)), '..');

async function listerJs(dir, acc = []) {
  const entries = await readdir(dir, { withFileTypes: true });
  for (const e of entries) {
    const p = join(dir, e.name);
    if (e.isDirectory()) {
      if (e.name === 'tests' || e.name === 'data') continue;
      await listerJs(p, acc);
    } else if (e.name.endsWith('.js') || e.name.endsWith('.mjs')) {
      acc.push(p);
    }
  }
  return acc;
}

describe('aucun appel réseau applicatif', () => {
  it('pas de fetch, XMLHttpRequest, WebSocket dans le code UI', async () => {
    const fichiers = await listerJs(racine);
    for (const f of fichiers) {
      if (f.includes(`${join('outils')}`)) continue;
      const texte = await readFile(f, 'utf8');
      assert.doesNotMatch(texte, /\bfetch\s*\(/, f);
      assert.doesNotMatch(texte, /XMLHttpRequest/, f);
      assert.doesNotMatch(texte, /\bWebSocket\b/, f);
      // namespace SVG autorisé ; tout autre http(s) interdit
      const sansSvgNs = texte.replaceAll('http://www.w3.org/2000/svg', '');
      assert.doesNotMatch(sansSvgNs, /https?:\/\//, f);
    }
  });
});
