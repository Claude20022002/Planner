/**
 * Génère dashboard/methodologie.html depuis docs/PROTOCOL.md et un summary.v1.
 * Usage : node dashboard/outils/methodologie.mjs [--summary chemin.js|json]
 * Aucun chiffre de résultat dans le gabarit : ils viennent du résumé ou du protocole.
 */
import { readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { TEXTES_VUES } from './methodologie-vues.mjs';

export { TEXTES_VUES };

const __dir = dirname(fileURLToPath(import.meta.url));
const racineDashboard = resolve(__dir, '..');
const racineRepo = resolve(__dir, '../..');

export function echapper(s) {
  return String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export function afficher(v) {
  if (v === null || v === undefined || v === '') return '—';
  return echapper(v);
}

/** Découpe PROTOCOL.md en sections ##. */
export function parserProtocole(md) {
  const lignes = md.replace(/\r\n/g, '\n').split('\n');
  const meta = { etat: null, sections: [] };
  let section = null;
  let buf = [];

  const flush = () => {
    if (!section) return;
    const texte = buf.join('\n').trim();
    section.paragraphes = texte
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean);
    meta.sections.push(section);
    buf = [];
  };

  for (const ligne of lignes) {
    const mEtat = ligne.match(/\|\s*État\s*\|\s*(.+?)\s*\|/);
    if (mEtat) {
      const brut = mEtat[1].replace(/\*\*/g, '').trim();
      meta.etat = /brouillon/i.test(brut)
        ? 'BROUILLON, non figé'
        : (brut.split(/[.(]/)[0].trim() || brut);
    }

    const h2 = ligne.match(/^##\s+(.+)/);
    if (h2) {
      flush();
      section = { titre: h2[1].trim(), paragraphes: [] };
      continue;
    }
    if (section) buf.push(ligne);
  }
  flush();
  return meta;
}

function blocParagraphe(texte) {
  const t = texte.trim();
  if (t.startsWith('|') && t.includes('\n|')) {
    return `<pre class="tableau-md">${echapper(t)}</pre>`;
  }
  if (t.split('\n').every((l) => /^[-*] /.test(l) || l === '')) {
    const items = t.split('\n').filter((l) => /^[-*] /.test(l))
      .map((l) => `<li>${echapper(l.replace(/^[-*] /, ''))}</li>`).join('');
    return `<ul>${items}</ul>`;
  }
  return `<p>${echapper(t).replaceAll('\n', '<br>')}</p>`;
}

export function chargerSummaryDepuisSource(texte, chemin) {
  if (chemin.endsWith('.js') || texte.includes('window.__SUMMARY__')) {
    const m = texte.match(/window\.__SUMMARY__\s*=\s*(\{[\s\S]*\})\s*;?\s*$/);
    if (!m) throw new Error('window.__SUMMARY__ introuvable');
    return JSON.parse(m[1]);
  }
  return JSON.parse(texte);
}

export function genererHtml({ protocole, summary }) {
  const env = summary.environment || {};
  const proto = summary.protocol || {};
  const defs = summary.definitions || [];
  const synthetique = !!summary.synthetic;
  const etatProto = protocole.etat || '—';

  const defsHtml = defs.length
    ? defs.map((d) =>
      `<dt>${afficher(d.term)}</dt><dd>${afficher(d.text)}</dd>`).join('')
    : '<dt>—</dt><dd>—</dd>';

  const envHtml = [
    ['CPU', env.cpu],
    ['Cœurs', env.cores],
    ['RAM (Go)', env.ram_gb],
    ['OS', env.os],
    ['Python', env.python],
    ['Solveur (banc)', env.solver_version],
    ['git', env.git_sha],
    ['image', env.image_digest],
  ].map(([k, v]) => `<dt>${echapper(k)}</dt><dd>${afficher(v)}</dd>`).join('');

  const protoHtml = [
    ['État du document', etatProto],
    ['SHA gel (résumé)', proto.sha],
    ['Gelé le', proto.frozen_at],
    ['n_runs (protocole résumé)', proto.n_runs],
    ['ε (gap)', proto.epsilon],
  ].map(([k, v]) => `<dt>${echapper(k)}</dt><dd>${afficher(v)}</dd>`).join('');

  const vuesHtml = TEXTES_VUES.map((v) => `
    <article class="carte-vue" id="vue-${echapper(v.id)}">
      <h3>${echapper(v.titre)}</h3>
      <p><strong>Ce qu’on voit.</strong> ${echapper(v.voit)}</p>
      <p><strong>Comment le lire.</strong> ${echapper(v.lire)}</p>
      <p class="avertissement"><strong>Ne pas conclure.</strong> ${echapper(v.pas)}</p>
    </article>`).join('\n');

  const limites = protocole.sections.find((s) => /limites/i.test(s.titre));
  const limitesHtml = limites
    ? limites.paragraphes.map(blocParagraphe).join('\n')
    : '<p>—</p>';

  const autres = protocole.sections
    .filter((s) => !/limites/i.test(s.titre))
    .map((s, i) => {
      const id = `sec-proto-${i}`;
      return `
      <section class="bloc-meta" aria-labelledby="${id}">
        <h2 id="${id}">${echapper(s.titre)}</h2>
        ${s.paragraphes.map(blocParagraphe).join('\n')}
      </section>`;
    }).join('\n');

  const bandeau = synthetique
    ? `<div class="bandeau-fictif" role="status">Données fictives · protocole ${echapper(etatProto)} · page générée, aucun appel réseau</div>`
    : `<div class="bandeau-fictif" role="status">Protocole · ${echapper(etatProto)}</div>`;

  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Méthodologie · Banc d’essai du solveur · Planner</title>
  <link rel="stylesheet" href="style.css">
  <link rel="stylesheet" href="methodologie.css">
</head>
<body>
  ${bandeau}

  <header class="entete">
    <div>
      <h1>Méthodologie</h1>
      <p class="sous-titre">Comment lire les graphiques · gap, P95, PAR10 · limites de l’étude</p>
    </div>
    <div class="entete-actions">
      <a class="btn" href="index.html">Tableau de bord</a>
      <a class="btn" href="deplacement.html">Maquette déplacement</a>
      <button type="button" class="btn" id="btn-theme" aria-pressed="false">Sombre</button>
    </div>
  </header>

  <main class="page page-methodologie">
    <section class="bloc-meta" aria-labelledby="titre-limites">
      <h2 id="titre-limites">Limites de l’étude</h2>
      ${limitesHtml}
    </section>

    <section class="bloc-meta" aria-labelledby="titre-proto">
      <h2 id="titre-proto">Protocole (résumé embarqué)</h2>
      <dl class="grille-dl">${protoHtml}</dl>
    </section>

    <section class="bloc-meta" aria-labelledby="titre-env">
      <h2 id="titre-env">Environnement mesuré</h2>
      <dl class="grille-dl">${envHtml}</dl>
    </section>

    <section class="bloc-meta" aria-labelledby="titre-def">
      <h2 id="titre-def">Définitions (gap, P95, PAR10…)</h2>
      <dl class="grille-dl">${defsHtml}</dl>
      <p class="aide">Les formules détaillées sont dans le protocole et le contrat § 4 et § 6. Une valeur absente s’affiche « — ».</p>
    </section>

    <section class="bloc-meta" aria-labelledby="titre-vues">
      <h2 id="titre-vues">Lire chaque vue du tableau de bord</h2>
      <div class="grille-vues">${vuesHtml}</div>
    </section>

    ${autres}
  </main>

  <script type="module">
    function themeActuel() {
      const attr = document.documentElement.getAttribute('data-theme');
      if (attr === 'sombre' || attr === 'clair') return attr;
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'sombre' : 'clair';
    }
    function sync() {
      const sombre = themeActuel() === 'sombre';
      const btn = document.getElementById('btn-theme');
      btn.textContent = sombre ? 'Clair' : 'Sombre';
      btn.setAttribute('aria-pressed', sombre ? 'true' : 'false');
    }
    document.getElementById('btn-theme').addEventListener('click', () => {
      const sombre = themeActuel() === 'sombre';
      document.documentElement.setAttribute('data-theme', sombre ? 'clair' : 'sombre');
      sync();
    });
    sync();
  </script>
</body>
</html>
`;
}

export async function genererMethodologie(options = {}) {
  const cheminProto = options.protocole
    || resolve(racineRepo, 'docs/PROTOCOL.md');
  const cheminSummary = options.summary
    || resolve(racineDashboard, 'data/resume.js');
  const dest = options.out || resolve(racineDashboard, 'methodologie.html');

  const md = await readFile(cheminProto, 'utf8');
  const srcSummary = await readFile(cheminSummary, 'utf8');
  const summary = chargerSummaryDepuisSource(srcSummary, cheminSummary);
  if (!summary || summary.schema_version !== 'summary.v1') {
    throw new Error('summary.v1 attendu');
  }
  const protocole = parserProtocole(md);
  const html = genererHtml({ protocole, summary });
  await writeFile(dest, html, 'utf8');
  return { dest, etat: protocole.etat, synthetic: !!summary.synthetic };
}

const estPrincipal = process.argv[1]
  && resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (estPrincipal) {
  let summary = null;
  for (let i = 2; i < process.argv.length; i++) {
    if (process.argv[i] === '--summary') summary = process.argv[++i];
  }
  genererMethodologie({ summary: summary ? resolve(summary) : undefined })
    .then((r) => {
      console.log(`OK ${r.dest} · etat=${r.etat} · synthetic=${r.synthetic}`);
    })
    .catch((err) => {
      console.error(err);
      process.exit(2);
    });
}
