/**
 * Empaquette results/summary.json (ou données fictives) en dashboard/data/summary.js.
 * Usage : node dashboard/outils/empaqueter.mjs [--fictif] [--in chemin.json] [--out chemin.js]
 */
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { genererDonneesFactices } from './donnees-factices.mjs';

const __dir = dirname(fileURLToPath(import.meta.url));
const racine = resolve(__dir, '../..');

function args(argv) {
  const out = { fictif: false, in: null, out: null };
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === '--fictif') out.fictif = true;
    else if (argv[i] === '--in') out.in = argv[++i];
    else if (argv[i] === '--out') out.out = argv[++i];
  }
  return out;
}

export function empaqueterObjet(summary) {
  if (!summary || summary.schema_version !== 'summary.v1') {
    throw new Error('summary.v1 attendu');
  }
  const json = JSON.stringify(summary);
  return `/* généré — ne pas éditer à la main */\nwindow.__SUMMARY__ = ${json};\n`;
}

export async function empaqueter(options = {}) {
  const dest = resolve(
    options.out || resolve(__dir, '../data/summary.js'),
  );
  let summary;
  if (options.fictif) {
    summary = genererDonneesFactices();
  } else {
    const src = resolve(options.in || resolve(racine, 'results/summary.json'));
    summary = JSON.parse(await readFile(src, 'utf8'));
  }
  const texte = empaqueterObjet(summary);
  await mkdir(dirname(dest), { recursive: true });
  await writeFile(dest, texte, 'utf8');
  return { dest, synthetic: !!summary.synthetic, n_runs: summary.runs?.length ?? 0 };
}

const estPrincipal = process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (estPrincipal) {
  const a = args(process.argv);
  empaqueter({ fictif: a.fictif, in: a.in, out: a.out })
    .then((r) => {
      console.log(`OK ${r.dest} · runs=${r.n_runs} · synthetic=${r.synthetic}`);
    })
    .catch((err) => {
      console.error(err);
      process.exit(2);
    });
}
