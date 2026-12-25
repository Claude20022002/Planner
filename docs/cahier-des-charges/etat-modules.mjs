#!/usr/bin/env node
/**
 * Rôle : écrit etat-modules.md, le tableau « état des fonctions par module » du cahier (partie 6),
 * en comptant les lignes de docs/plan/suivi.md. Règle de classement, d'après le premier mot de la
 * colonne « État » : fait (« fait », « fusionnée »), en cours (« en cours », « PR ouverte »),
 * à faire, reporté ou gelé, autre (état composé : à lire dans le suivi).
 * Lancement : node etat-modules.mjs (depuis n'importe quel dossier)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dossier = path.dirname(fileURLToPath(import.meta.url));
const suivi = fs.readFileSync(path.join(dossier, '..', 'plan', 'suivi.md'), 'utf8').replace(/\r\n/g, '\n');
const lignes = suivi.split('\n').filter((l) => /^\| \[[A-Z]{3}-\d+/.test(l));
const NOMS = {
  PLA: 'Plateforme multi-écoles', EXP: 'Exploitation', MOT: 'Moteur de planification', EDT: 'Emploi du temps',
  ADM: 'Administration', VSC: 'Vie scolaire', COU: 'Espace de cours', BIB: 'Bibliothèque', QJE: 'Quiz, jeux et IA (anciens numéros)',
  QUI: 'Quiz', JEU: 'Jeux pédagogiques', IAG: 'IA', MOB: 'Application mobile', UIX: 'Interface du site', VIT: 'Site vitrine',
  VEN: 'Vente et modules', FIN: 'Finance', QUA: 'Qualité et documentation', MKT: 'Marketing', COM: 'Communication',
  ETA: 'Échanges avec l\'État', PAI: 'Paiements', RHP: 'Personnel et paie', FOR: 'Formation continue', DOC: 'Documents vérifiables',
  INS: 'Admissions', PIL: 'Pilotage', GRP: 'Groupes et réseaux', STA: 'Stages et alternance', SER: 'Services annexes',
  STK: 'Stocks et achats', RES: 'Ressources', SUI: 'Suivi',
};
const classes = ['fait', 'en cours', 'à faire', 'reporté ou gelé', 'autre'];
const classer = (e) => {
  if (/^\**(fait|fusionn)/i.test(e)) return 'fait';
  if (/^\**(en cours|PR ouverte)/i.test(e)) return 'en cours';
  if (/^\**à faire/i.test(e)) return 'à faire';
  if (/^\**(report|gel)/i.test(e)) return 'reporté ou gelé';
  return 'autre';
};
const parModule = {};
for (const l of lignes) {
  const c = l.split('|').map((s) => s.trim());
  const code = c[1].match(/\[([A-Z]{3})-/)[1];
  const m = (parModule[code] ??= Object.fromEntries(classes.map((k) => [k, 0])));
  m[classer(c[5] || '')]++;
}
const total = Object.fromEntries(classes.map((k) => [k, 0]));
const corps = Object.entries(parModule).sort().map(([code, m]) => {
  classes.forEach((k) => (total[k] += m[k]));
  const n = classes.reduce((s, k) => s + m[k], 0);
  return `| ${code} | ${NOMS[code] || code} | ${n} | ${classes.map((k) => m[k]).join(' | ')} |`;
});
const n = classes.reduce((s, k) => s + total[k], 0);
const sortie = [
  '<!-- Produit par etat-modules.mjs d\'après docs/plan/suivi.md : ne pas modifier à la main. -->',
  '',
  '| Code | Module | Fonctions | Faites | En cours | À faire | Reportées ou gelées | Autre état |',
  '|---|---|---:|---:|---:|---:|---:|---:|',
  ...corps,
  `| | **Total** | **${n}** | ${classes.map((k) => `**${total[k]}**`).join(' | ')} |`,
  '',
].join('\n');
fs.writeFileSync(path.join(dossier, 'etat-modules.md'), sortie);
console.log(`etat-modules.md : ${n} fonctions, ${Object.keys(parModule).length} modules`);
