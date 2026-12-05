/**
 * Vue 1 — temps vs taille (log-log) + ajustement t = a·n^b.
 */
import { filtrer } from '../filtres.js';
import { fmtNombre, fmtSecondes } from '../format.js';
import { t } from '../i18n.js';
import { rendreTableauSecours } from '../table.js';
import {
  cadre, axes, echelleLog, ticksLog, points, ligne,
} from '../svg.js';

const COULEURS = {
  planner: 'var(--ligne-1)',
  'planner-fix': 'var(--ligne-2)',
  cpsat: 'var(--ligne-3)',
  highs: 'var(--ligne-4)',
  cbc: 'var(--ligne-5)',
};

export function rendreTemps(hostGraph, hostTable, summary, filtres) {
  const runs = filtrer(summary.runs || [], filtres)
    .filter((r) => r.t_total != null && r.size_n > 0);
  const fits = filtrer(summary.fits || [], filtres);

  if (!runs.length) {
    hostGraph.textContent = t('aucuneDonnee');
    hostTable.replaceChildren();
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
  svg.querySelectorAll('.pt').forEach((c, i) => {
    c.style.fill = COULEURS[pts[i].solver] || 'var(--bleu)';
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

  const host = document.createElement('div');
  hostTable.replaceChildren(host);
  const aide = document.createElement('p');
  aide.className = 'aide';
  aide.textContent = `${t('ajustement')} · ${t('icB')}`;
  host.appendChild(aide);

  const fitHost = document.createElement('div');
  host.appendChild(fitHost);
  rendreTableauSecours(fitHost, {
    caption: t('ajustement'),
    thead: '<tr><th>Solveur</th><th>Fils</th><th>Profil</th><th>a</th><th>b (IC)</th></tr>',
    rows: fits.map((f) => {
      const b = f.b?.value == null ? '—' : fmtNombre(f.b.value, 3);
      const ic = f.b?.lo == null ? '' : ` [${fmtNombre(f.b.lo, 3)} ; ${fmtNombre(f.b.hi, 3)}]`;
      return `<tr><td>${f.solver}</td><td>${f.threads}</td><td>${f.profile}</td>
        <td>${fmtNombre(f.a, 3)}</td><td>${b}${ic}</td></tr>`;
    }),
    open: true,
  });

  const runHost = document.createElement('div');
  host.appendChild(runHost);
  rendreTableauSecours(runHost, {
    caption: t('tableauSecours'),
    thead: '<tr><th>run</th><th>solveur</th><th>n</th><th>t</th><th>statut</th></tr>',
    rows: runs.map((r) =>
      `<tr><td>${r.run_id}</td><td>${r.solver}</td><td>${fmtNombre(r.size_n, 0)}</td>
       <td>${fmtSecondes(r.t_total)}</td><td>${r.status}</td></tr>`),
  });
}
