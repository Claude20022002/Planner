/**
 * Vue 1 — temps vs taille (log-log) + ajustement t = a·n^b.
 */
import { filtrer } from '../filtres.js';
import { fmtNombre, fmtSecondes } from '../format.js';
import { t } from '../i18n.js';
import {
  cadre, axes, echelleLog, ticksLog, points, ligne,
} from '../svg.js';

const COULEURS = {
  planner: 'var(--ligne-1)',
  cpsat: 'var(--ligne-2)',
  highs: 'var(--ligne-3)',
  ortools: 'var(--ligne-4)',
};

/**
 * @param {HTMLElement} hostGraph
 * @param {HTMLElement} hostTable
 * @param {object} summary
 * @param {import('../filtres.js').Filtres} filtres
 */
export function rendreTemps(hostGraph, hostTable, summary, filtres) {
  const runs = filtrer(summary.runs || [], filtres)
    .filter((r) => r.t_total != null && r.size_n > 0);
  const fits = filtrer(summary.fits || [], filtres);

  if (!runs.length) {
    hostGraph.textContent = t('aucuneDonnee');
    hostTable.innerHTML = '';
    return;
  }

  const xs = runs.map((r) => r.size_n);
  const ys = runs.map((r) => r.t_total);
  const xMin = Math.min(...xs);
  const xMax = Math.max(...xs);
  const yMin = Math.min(...ys);
  const yMax = Math.max(...ys);

  const { svg, plot } = cadre(hostGraph);
  const xOf = echelleLog(xMin, xMax, plot.x0, plot.x1);
  const yOf = echelleLog(yMin, yMax, plot.y1, plot.y0);

  axes(svg, plot, {
    xTicks: ticksLog(xMin, xMax, xOf),
    yTicks: ticksLog(yMin, yMax, yOf),
    xLabel: 'n',
    yLabel: 't (s)',
    logX: true,
    logY: true,
  });

  const pts = runs.map((r) => ({
    x: xOf(r.size_n),
    y: yOf(r.t_total),
    solver: r.solver,
  }));
  points(svg, pts);

  // colorer par solveur via CSS custom — attribut data
  svg.querySelectorAll('.pt').forEach((c, i) => {
    const s = pts[i].solver;
    c.style.fill = COULEURS[s] || 'var(--bleu)';
  });

  for (const fit of fits) {
    if (fit.a == null || fit.b?.value == null) continue;
    const curve = [];
    for (let i = 0; i <= 40; i++) {
      const n = 10 ** (Math.log10(xMin) + (i / 40) * (Math.log10(xMax) - Math.log10(xMin)));
      const tv = fit.a * n ** fit.b.value;
      if (tv < yMin || tv > yMax) continue;
      curve.push({ x: xOf(n), y: yOf(tv) });
    }
    ligne(svg, curve, { className: 'courbe-fit' });
  }

  const legende = fits.map((f) => {
    const b = f.b?.value == null ? '—' : fmtNombre(f.b.value, 3);
    const ic = f.b?.lo == null ? '' : ` [${fmtNombre(f.b.lo, 3)} ; ${fmtNombre(f.b.hi, 3)}]`;
    return `<tr><td>${f.solver}</td><td>${f.threads}</td><td>${f.profile}</td>
      <td>${fmtNombre(f.a, 3)}</td><td>${b}${ic}</td></tr>`;
  }).join('');

  const echantillon = runs.slice(0, 200).map((r) =>
    `<tr><td>${r.run_id}</td><td>${r.solver}</td><td>${fmtNombre(r.size_n, 0)}</td>
     <td>${fmtSecondes(r.t_total)}</td><td>${r.status}</td></tr>`).join('');

  hostTable.innerHTML = `
    <p class="aide">${t('ajustement')} · ${t('icB')}</p>
    <table class="secours">
      <caption>${t('ajustement')}</caption>
      <thead><tr><th>Solveur</th><th>Fils</th><th>Profil</th><th>a</th><th>b (IC)</th></tr></thead>
      <tbody>${legende || '<tr><td colspan="5">—</td></tr>'}</tbody>
    </table>
    <table class="secours">
      <caption>${t('tableauSecours')} (200 / ${runs.length})</caption>
      <thead><tr><th>run</th><th>solveur</th><th>n</th><th>t</th><th>statut</th></tr></thead>
      <tbody>${echantillon}</tbody>
    </table>`;
}
