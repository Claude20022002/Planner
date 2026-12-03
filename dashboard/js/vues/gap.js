/**
 * Vue 3 — évolution du gap avec bandes d'interprétation.
 */
import { filtrer } from '../filtres.js';
import { fmtNombre } from '../format.js';
import { t } from '../i18n.js';
import {
  cadre, axes, echelleLineaire, ticksLin, points, bande,
} from '../svg.js';

export function rendreGap(hostGraph, hostTable, summary, filtres) {
  const runs = filtrer(summary.runs || [], filtres)
    .filter((r) => r.gap != null)
    .sort((a, b) => a.seed - b.seed);

  if (!runs.length) {
    hostGraph.textContent = t('aucuneDonnee');
    hostTable.innerHTML = '';
    return;
  }

  const gaps = runs.map((r) => r.gap);
  const yMax = Math.max(12, ...gaps);
  const { svg, plot } = cadre(hostGraph);
  const xOf = echelleLineaire(0, runs.length - 1, plot.x0, plot.x1);
  const yOf = echelleLineaire(0, yMax, plot.y1, plot.y0);

  // bandes (du fond vers l'avant)
  bande(svg, plot, yOf(10), yOf(yMax), 'bande-faible');
  bande(svg, plot, yOf(5), yOf(10), 'bande-moyen');
  bande(svg, plot, yOf(1), yOf(5), 'bande-bon');
  bande(svg, plot, yOf(0), yOf(1), 'bande-excellent');

  axes(svg, plot, {
    xTicks: ticksLin(0, runs.length - 1, xOf, 4).map((tk) => ({
      ...tk,
      label: String(Math.round(Number(tk.label)) || 0),
    })),
    yTicks: ticksLin(0, yMax, yOf),
    xLabel: 'run (ordre graine)',
    yLabel: 'gap %',
  });

  points(svg, runs.map((r, i) => ({
    x: xOf(i),
    y: yOf(r.gap),
    solver: r.solver,
  })));

  hostTable.innerHTML = `
    <p class="aide">${t('bandeGap')}</p>
    <table class="secours">
      <caption>${t('tableauSecours')} (200 / ${runs.length})</caption>
      <thead><tr><th>run</th><th>solveur</th><th>gap %</th><th>statut</th></tr></thead>
      <tbody>${runs.slice(0, 200).map((r) =>
    `<tr><td>${r.run_id}</td><td>${r.solver}</td>
     <td>${fmtNombre(r.gap)}</td><td>${r.status}</td></tr>`).join('')}</tbody>
    </table>`;
}
