/**
 * CU-02 : génération de methodologie.html depuis protocole + summary.
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  genererMethodologie,
  genererHtml,
  parserProtocole,
  TEXTES_VUES,
  chargerSummaryDepuisSource,
} from '../outils/methodologie.mjs';

const racine = join(dirname(fileURLToPath(import.meta.url)), '..');
const repo = join(racine, '..');

describe('CU-02 méthodologie', () => {
  it('parserProtocole lit les titres ## et l’état', async () => {
    const md = await readFile(join(repo, 'docs/PROTOCOL.md'), 'utf8');
    const p = parserProtocole(md);
    assert.match(p.etat, /BROUILLON|figé/i);
    assert.ok(p.sections.some((s) => /Limites/i.test(s.titre)));
    assert.ok(p.sections.some((s) => /Hypothèses/i.test(s.titre)));
  });

  it('une valeur du résumé apparaît dans la page régénérée', async () => {
    const dossier = await mkdtemp(join(tmpdir(), 'cu02-'));
    try {
      const cpu = `CPU-TEST-${Date.now()}`;
      const resumeSrc = await readFile(join(racine, 'data/resume.js'), 'utf8');
      const summary = chargerSummaryDepuisSource(resumeSrc, 'resume.js');
      summary.environment = { ...summary.environment, cpu };
      const cheminSummary = join(dossier, 'resume.js');
      await writeFile(
        cheminSummary,
        `window.__SUMMARY__ = ${JSON.stringify(summary)};\n`,
        'utf8',
      );
      const out = join(dossier, 'methodologie.html');
      await genererMethodologie({
        summary: cheminSummary,
        protocole: join(repo, 'docs/PROTOCOL.md'),
        out,
      });
      const html = await readFile(out, 'utf8');
      assert.ok(html.includes(cpu), 'CPU du résumé absent de la page');
      assert.match(html, /P50 \/ P95|Gap|Porte/);
      assert.match(html, /Limites de l’étude|Limites connues/);
    } finally {
      await rm(dossier, { recursive: true, force: true });
    }
  });

  it('le gabarit TEXTES_VUES ne contient pas de chiffre de résultat', () => {
    const texte = JSON.stringify(TEXTES_VUES);
    // Interdit : scores / gaps / temps typiques de campagne en dur dans le gabarit
    assert.doesNotMatch(texte, /\b74[.,]4205\b/);
    assert.doesNotMatch(texte, /\bscore\s*[:=]\s*\d/i);
    assert.doesNotMatch(texte, /\b\d+[.,]\d+\s*%/);
    assert.doesNotMatch(texte, /\b\d{2,}\.\d{2,}\b/);
  });

  it('valeur absente → tiret cadratin', () => {
    const html = genererHtml({
      protocole: { etat: 'BROUILLON, non figé', sections: [] },
      summary: {
        schema_version: 'summary.v1',
        synthetic: true,
        environment: { cpu: null },
        protocol: { sha: null, frozen_at: null, n_runs: null, epsilon: null },
        definitions: [],
      },
    });
    assert.match(html, /<dd>—<\/dd>/);
  });

  it('fichiers sous 300 lignes', async () => {
    for (const f of ['outils/methodologie.mjs', 'methodologie.css']) {
      const texte = await readFile(join(racine, f), 'utf8');
      const n = texte.split(/\r?\n/).length;
      assert.ok(n <= 300, `${f} : ${n} lignes`);
    }
  });
});
