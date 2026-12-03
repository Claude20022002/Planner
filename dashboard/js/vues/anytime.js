/**
 * Vue 2 — qualité vs temps (courbes anytime).
 */
import { filtrer } from '../filtres.js';
import { fmtNombre } from '../format.js';
import { t } from '../i18n.js';
import {
  cadre, axes, echelleLog, echelleLineaire, ticksLog, ticksLin, ligne,
} from '../svg.js';

const COULEURS = ['var(--ligne-1)', 'var(--ligne-2)', 'var(--ligne-3)',
  'var(--ligne-4)', 'var(--ligne-5)', 'var(--ligne-6)'];

export function rendreAnytime(hostGraph, hostTable, summary, filtres) {
  const series = filtrer(summary.anytime || [], filtres);
  if (!series.length) {
    hostGraph.textContent = t('aucuneDonnee');
    hostTable.innerHTML = '';
    return;
  }

  let tMin = Infinity;
  let tMax = 0;
  let gMax = 1;
  for (const s of series) {
    for (const p of s.points || []) {
      tMin = Math.min(tMin, p.t);
      tMax = Math.max(tMax, p.t);
      if (p.gap?.value != null) gMax = Math.max(gMax, p.gap.value);
    }
  }
  tMin = Math.max(tMin, 1e-3);

  const { svg, plot } = cadre(hostGraph);
  const xOf = echelleLog(tMin, tMax, plot.x0, plot.x1);
  const yOf = echelleLineaire(0, gMax, plot.y1, plot.y0);

  axes(svg, plot, {
    xTicks: ticksLog(tMin, tMax, xOf),
    yTicks: ticksLin(0, gMax, yOf),
    xLabel: 't (s)',
    yLabel: 'gap %',
    logX: true,
  });

  const rows = [];
  series.forEach((s, i) => {
    const pts = (s.points || [])
      .filter((p) => p.gap?.value != null)
      .map((p) => ({ x: xOf(p.t), y: yOf(p.gap.value) }));
    ligne(svg, pts, { className: 'courbe', stroke: COULEURS[i % COULEURS.length] });
    for (const p of s.points || []) {
      rows.push(`<tr><td>${s.solver}</td><td>${s.scenario}</td><td>${s.threads}</td>
        <td>${s.profile}</td><td>${fmtNombre(p.t)}</td>
        <td>${p.gap?.value == null ? '—' : fmtNombre(p.gap.value)}</td>
        <td>${fmtNombre(p.feasible_rate, 2)}</td></tr>`);
    }
  });

  hostTable.innerHTML = `
    <table class="secours">
      <caption>${t('tableauSecours')}</caption>
      <thead><tr><th>solveur</th><th>scénario</th><th>fils</th><th>profil</th>
        <th>t</th><th>gap</th><th>faisable</th></tr></thead>
      <tbody>${rows.join('')}</tbody>
    </table>`;
}
