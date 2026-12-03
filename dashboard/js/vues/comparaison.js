/**
 * Vue 5 — profils de performance + tableau agrégé.
 */
import { filtrer } from '../filtres.js';
import { fmtIc, fmtNombre, fmtSecondes } from '../format.js';
import { t } from '../i18n.js';
import {
  cadre, axes, echelleLineaire, ticksLin, ligne,
} from '../svg.js';

const COULEURS = ['var(--ligne-1)', 'var(--ligne-2)', 'var(--ligne-3)',
  'var(--ligne-4)', 'var(--ligne-5)', 'var(--ligne-6)'];

export function rendreComparaison(hostGraph, hostTable, summary, filtres) {
  const profils = filtrer(summary.performance_profiles || [], filtres);
  const aggs = filtrer(summary.aggregates || [], filtres);

  if (!profils.length && !aggs.length) {
    hostGraph.textContent = t('aucuneDonnee');
    hostTable.innerHTML = '';
    return;
  }

  const { svg, plot } = cadre(hostGraph);
  const xOf = echelleLineaire(1, 10, plot.x0, plot.x1);
  const yOf = echelleLineaire(0, 1, plot.y1, plot.y0);

  axes(svg, plot, {
    xTicks: ticksLin(1, 10, xOf),
    yTicks: ticksLin(0, 1, yOf),
    xLabel: 'τ',
    yLabel: 'ρ(τ)',
  });

  profils.forEach((p, i) => {
    const pts = (p.points || []).map(([tau, rho]) => ({
      x: xOf(tau),
      y: yOf(rho),
    }));
    ligne(svg, pts, { className: 'courbe', stroke: COULEURS[i % COULEURS.length] });
  });

  const corps = aggs.map((a) => `
    <tr>
      <td>${a.solver}</td><td>${a.scenario}</td><td>${a.tension ?? '—'}</td>
      <td>${a.threads}</td><td>${a.profile}</td>
      <td>${a.n_runs}</td><td>${a.n_invalid}</td>
      <td>${fmtIc(a.success_rate, 2)}</td>
      <td>${a.p50?.value == null ? '—' : fmtSecondes(a.p50.value)}</td>
      <td>${a.p95?.value == null ? '—' : fmtSecondes(a.p95.value)}</td>
      <td>${a.gap_p50?.value == null ? '—' : fmtNombre(a.gap_p50.value)}</td>
      <td>${a.par10?.value == null ? '—' : fmtSecondes(a.par10.value)}</td>
    </tr>`).join('');

  hostTable.innerHTML = `
    <table class="secours">
      <caption>${t('vueComparaison')}</caption>
      <thead><tr>
        <th>solveur</th><th>scénario</th><th>tension</th><th>fils</th><th>profil</th>
        <th>n</th><th>invalid</th><th>succès</th><th>P50</th><th>P95</th>
        <th>gap P50</th><th>PAR10</th>
      </tr></thead>
      <tbody>${corps || '<tr><td colspan="12">—</td></tr>'}</tbody>
    </table>`;
}
