/**
 * Vue 6 — taux de réussite par cellule d'agrégat.
 */
import { filtrer } from '../filtres.js';
import { fmtIc, fmtNombre } from '../format.js';
import { t } from '../i18n.js';
import {
  cadre, axes, echelleLineaire, ticksLin, el,
} from '../svg.js';

export function rendreReussite(hostGraph, hostTable, summary, filtres) {
  const aggs = filtrer(summary.aggregates || [], filtres)
    .filter((a) => a.success_rate?.value != null)
    .sort((a, b) => (b.success_rate.value ?? 0) - (a.success_rate.value ?? 0));

  if (!aggs.length) {
    hostGraph.textContent = t('aucuneDonnee');
    hostTable.innerHTML = '';
    return;
  }

  const top = aggs.slice(0, 24);
  const { svg, plot, h } = cadre(hostGraph, { h: Math.max(360, top.length * 22) });
  const xOf = echelleLineaire(0, 1, plot.x0, plot.x1);
  const yStep = plot.h / top.length;

  axes(svg, plot, {
    xTicks: ticksLin(0, 1, xOf),
    yTicks: [],
    xLabel: 'taux',
    yLabel: '',
  });

  top.forEach((a, i) => {
    const y = plot.y0 + i * yStep + 4;
    const w = xOf(a.success_rate.value) - plot.x0;
    const bar = el('rect', {
      x: plot.x0,
      y,
      width: Math.max(0, w),
      height: Math.max(8, yStep - 6),
      class: 'barre-reussite',
    });
    svg.appendChild(bar);
    const lab = el('text', {
      x: plot.x0 + 4,
      y: y + Math.max(8, yStep - 6) / 2 + 4,
      class: 'tick-label barre-label',
    });
    lab.textContent = `${a.solver} · ${a.scenario} · ${a.threads}f`;
    svg.appendChild(lab);

    // IC en traits
    if (a.success_rate.lo != null && a.success_rate.hi != null) {
      const x1 = xOf(a.success_rate.lo);
      const x2 = xOf(a.success_rate.hi);
      const mid = y + Math.max(8, yStep - 6) / 2;
      svg.appendChild(el('line', {
        x1, x2, y1: mid, y2: mid, class: 'ic-barre',
      }));
    }
  });

  // éviter warning unused
  void h;

  hostTable.innerHTML = `
    <table class="secours">
      <caption>${t('vueReussite')}</caption>
      <thead><tr><th>solveur</th><th>scénario</th><th>tension</th><th>fils</th>
        <th>profil</th><th>taux</th><th>n</th></tr></thead>
      <tbody>${aggs.map((a) => `
        <tr><td>${a.solver}</td><td>${a.scenario}</td><td>${a.tension ?? '—'}</td>
        <td>${a.threads}</td><td>${a.profile}</td>
        <td>${fmtIc(a.success_rate, 2)}</td>
        <td>${fmtNombre(a.n_runs, 0)}</td></tr>`).join('')}</tbody>
    </table>`;
}
