#!/usr/bin/env node
/**
 * Rôle : écrit routes-api.md, l'annexe D du cahier (QUA-18) : une ligne par fichier de backend/routes/,
 * avec son préfixe, le nombre de routes par verbe HTTP, son rôle et son nom. Rien n'est réécrit à la main :
 *  - le préfixe est le premier chemin « /api… » du commentaire de tête du fichier, sinon la constante
 *    de montage qu'il exporte (export const MONTAGE_… = "/api/…") ;
 *  - le rôle est la fin de ce commentaire (après « Rôle : routes de … (…) : ») ;
 *  - une route est une ligne qui commence par <routeur>.get|post|put|patch|delete|all( ,
 *    ou par un appel d'aide <fonction>("get", … (forme de questionsClasseRoutes.js) ;
 *  - un sous-routeur sans préfixe propre prend celui du fichier de routes qui le charge ;
 *  - un fichier qu'aucun autre ne charge (app.js ou un autre routeur) est dit « non monté ».
 * Lancement : node routes-api.mjs (depuis n'importe quel dossier)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dossier = path.dirname(fileURLToPath(import.meta.url));
const backend = path.resolve(dossier, '..', '..', 'backend');
const dossierRoutes = path.join(backend, 'routes');
const VERBES = ['get', 'post', 'put', 'patch', 'delete', 'all'];
const ROUTE = new RegExp(`^\\s*(\\w+)\\.(${VERBES.join('|')})\\(`);
const AIDE = new RegExp(`^\\s*\\w+\\(\\s*["'](${VERBES.join('|')})["']\\s*,`);
const PAS_UN_ROUTEUR = new Set(['req', 'res', 'app', 'express']);

const lire = (f) => fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
const sansCommentaires = (t) => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
const fichiers = fs.readdirSync(dossierRoutes).filter((f) => f.endsWith('.js')).sort();
// Code qui peut charger un routeur : app.js et les autres fichiers de routes, commentaires retirés
const chargeurs = [path.join(backend, 'app.js'), ...fichiers.map((f) => path.join(dossierRoutes, f))]
  .map((f) => ({ f, code: sansCommentaires(lire(f)) }));

// Le premier bloc de commentaire du fichier, en une ligne
function commentaireDeTete(texte) {
  const bloc = texte.match(/^\s*(?:\/\*\*?([\s\S]*?)\*\/|((?:\s*\/\/.*\n)+))/);
  if (!bloc) return '';
  const brut = bloc[1] ?? bloc[2];
  return brut.split('\n').map((l) => l.replace(/^\s*(\*|\/\/)\s?/, '').trim()).filter(Boolean).join(' ');
}

const lignes = [];
const total = Object.fromEntries([...VERBES, 'n'].map((v) => [v, 0]));
for (const f of fichiers) {
  const texte = lire(path.join(dossierRoutes, f));
  const tete = commentaireDeTete(texte);
  const compte = Object.fromEntries([...VERBES, 'n'].map((v) => [v, 0]));
  for (const l of texte.split('\n')) {
    const m = l.match(ROUTE);
    if (m && !PAS_UN_ROUTEUR.has(m[1])) { compte[m[2]]++; compte.n++; continue; }
    const a = l.match(AIDE);
    if (a) { compte[a[1]]++; compte.n++; }
  }
  const prefixe = tete.match(/\/api[\w\-/:.]*/)?.[0]
    ?? texte.match(/export const MONTAGE\w*\s*=\s*["'](\/api[^"']*)["']/)?.[1] ?? '';
  const phrase = (tete.replace(/^Rôle\s*:\s*routes?[^:]*?\([^)]*\)\s*:\s*/i, '').replace(/^Rôle\s*:\s*/i, '') || '—')
    .replace(/\|/g, '/');
  const role = phrase.split(/(?<=\.)\s+(?=[A-ZÀ-Ý])/)[0];
  const base = f.replace(/\.js$/, '');
  const charge = new RegExp(`routes/${base}\\.js|\\./${base}\\.js`);
  const parents = chargeurs.filter(({ f: g, code }) => path.basename(g) !== f && charge.test(code)).map(({ f: g }) => path.basename(g));
  lignes.push({ f, prefixe: prefixe.replace(/[.,;]+$/, ''), compte, role: role.length > 140 ? `${role.slice(0, 137).trimEnd()}…` : role, monte: parents.length > 0, parents });
  if (parents.length) for (const k of Object.keys(total)) total[k] += compte[k];
}
// Sous-routeur sans préfixe : celui du fichier de routes qui le charge
for (const l of lignes) {
  if (l.prefixe) continue;
  const parent = lignes.find((p) => l.parents.includes(p.f) && p.prefixe);
  if (parent) l.prefixe = parent.prefixe;
}

lignes.sort((a, b) => (a.prefixe || '~').localeCompare(b.prefixe || '~') || a.f.localeCompare(b.f));
const parVerbe = (c) => VERBES.filter((v) => c[v] > 0).map((v) => `${c[v]} ${v.toUpperCase()}`).join(', ') || '—';
const cel = (l) => [
  l.prefixe ? `\`${l.prefixe}\`` : '—', l.compte.n, parVerbe(l.compte),
  `${l.monte ? '' : '**non monté** · '}${l.role} (\`${l.f}\`)`,
];
const sortie = [
  '<!-- Produit par routes-api.mjs d\'après backend/routes/ : ne pas modifier à la main. -->',
  '',
  '| Préfixe | Routes | Par verbe | Rôle (fichier) |',
  '|---|---:|---|---|',
  ...lignes.map((l) => `| ${cel(l).join(' | ')} |`),
  `| **Total des routes montées** | **${total.n}** | ${parVerbe(total)} | ${lignes.filter((l) => l.monte).length} fichiers montés sur ${lignes.length} |`,
  '',
].join('\n');
fs.writeFileSync(path.join(dossier, 'routes-api.md'), sortie);
console.log(`routes-api.md : ${fichiers.length} fichiers, ${total.n} routes montées`);
