/**
 * Vue 4 — mémoire (peak RSS).
 */
import { filtrer } from '../filtres.js';
import { fmtNombre } from '../format.js';
import { t } from '../i18n.js';
import {
  cadre, axes, echelleLog, echelleLineaire, ticksLog, ticksLin, points,
} from '../svg.js';

export function rendreMemoire(hostGraph, hostTable, summary, filtres) {
  const runs = filtrer(summary.runs || [], filtres)
    .filter((r) => r.peak_rss_mb != null && r.size_n > 0);

  if (!runs.length) {
    hostGraph.textContent = t('aucuneDonnee');
    hostTable.innerHTML = '';
    return;
  }

  const xs = runs.map((r) => r.size_n);
  const ys = runs.map((r) => r.peak_rss_mb);
  const { svg, plot } = cadre(hostGraph);
  const xOf = echelleLog(Math.min(...xs), Math.max(...xs), plot.x0, plot.x1);
  const yOf = echelleLineaire(0, Math.max(...ys), plot.y1, plot.y0);

  axes(svg, plot, {
    xTicks: ticksLog(Math.min(...xs), Math.max(...xs), xOf),
    yTicks: ticksLin(0, Math.max(...ys), yOf),
    xLabel: 'n',
    yLabel: 'RSS (Mo)',
    logX: true,
  });

  points(svg, runs.map((r) => ({
    x: xOf(r.size_n),
    y: yOf(r.peak_rss_mb),
    solver: r.solver,
  })));

  const parSolveur = {};
  for (const r of runs) {
    if (!parSolveur[r.solver]) parSolveur[r.solver] = [];
    parSolveur[r.solver].push(r.peak_rss_mb);
  }
  const resume = Object.entries(parSolveur).map(([s, arr]) => {
    const m = arr.reduce((a, b) => a + b, 0) / arr.length;
    return `<tr><td>${s}</td><td>${arr.length}</td><td>${fmtNombre(m, 1)}</td>
      <td>${fmtNombre(Math.max(...arr), 1)}</td></tr>`;
  }).join('');

  hostTable.innerHTML = `
    <table class="secours">
      <caption>${t('tableauSecours')}</caption>
      <thead><tr><th>solveur</th><th>n</th><th>RSS moy.</th><th>RSS max</th></tr></thead>
      <tbody>${resume}</tbody>
    </table>`;
}
