/**
 * Vue 3 — gap vs taille n (médiane + bande P50–P95), bandes d’interprétation du chef.
 */
import { filtrer } from '../filtres.js';
import { fmtNombre } from '../format.js';
import { t } from '../i18n.js';
import { rendreTableauSecours } from '../table.js';
import {
  cadre, axes, echelleLog, echelleLineaire, ticksLog, ticksLin, ligne, bande, el,
} from '../svg.js';

/** Bandes chef : 0 ; 0–1 excellent ; 1–3 très bon ; 3–5 bon ; 5–10 à examiner ; >10 insuffisant. */
export const BANDES_GAP = [
  { max: 1, className: 'bande-excellent', label: '0–1 excellent' },
  { max: 3, className: 'bande-tres-bon', label: '1–3 très bon' },
  { max: 5, className: 'bande-bon', label: '3–5 bon' },
  { max: 10, className: 'bande-examiner', label: '5–10 à examiner' },
  { max: Infinity, className: 'bande-insuffisant', label: '>10 insuffisant' },
];

const COULEURS = {
  planner: 'var(--ligne-1)',
  'planner-fix': 'var(--ligne-2)',
  cpsat: 'var(--ligne-3)',
  highs: 'var(--ligne-4)',
  cbc: 'var(--ligne-5)',
};

function bucketsParSolveur(runs) {
  const par = new Map();
  for (const r of runs) {
    if (r.gap == null || !(r.size_n > 0)) continue;
    if (!par.has(r.solver)) par.set(r.solver, []);
    par.get(r.solver).push(r);
  }
  const out = [];
  for (const [solver, list] of par) {
    const logs = list.map((r) => Math.log10(r.size_n));
    const lo = Math.min(...logs);
    const hi = Math.max(...logs);
    const nBin = Math.min(12, Math.max(4, Math.floor(list.length / 8)));
    const bins = Array.from({ length: nBin }, () => []);
    for (const r of list) {
      const t = hi === lo ? 0 : (Math.log10(r.size_n) - lo) / (hi - lo);
      const i = Math.min(nBin - 1, Math.floor(t * nBin));
      bins[i].push(r);
    }
    const points = bins.filter((b) => b.length).map((b) => {
      const gaps = b.map((x) => x.gap).sort((a, c) => a - c);
      const ns = b.map((x) => x.size_n).sort((a, c) => a - c);
      const mid = (arr, q) => {
        const pos = (arr.length - 1) * q;
        const a = Math.floor(pos);
        const c = Math.ceil(pos);
        return a === c ? arr[a] : arr[a] * (c - pos) + arr[c] * (pos - a);
      };
      return {
        solver,
        size_n: mid(ns, 0.5),
        p50: mid(gaps, 0.5),
        p05: mid(gaps, 0.05),
        p95: mid(gaps, 0.95),
        n: b.length,
      };
    });
    out.push({ solver, points });
  }
  return out;
}

export function rendreGap(hostGraph, hostTable, summary, filtres) {
  const runs = filtrer(summary.runs || [], filtres).filter((r) => r.gap != null);
  if (!runs.length) {
    hostGraph.textContent = t('aucuneDonnee');
    hostTable.replaceChildren();
    return;
  }

  const series = bucketsParSolveur(runs);
  const xs = series.flatMap((s) => s.points.map((p) => p.size_n));
  const ys = series.flatMap((s) => s.points.map((p) => p.p95));
  const xMin = Math.min(...xs);
  const xMax = Math.max(...xs);
  const yMax = Math.max(12, ...ys);

  const { svg, plot } = cadre(hostGraph);
  const xOf = echelleLog(xMin, xMax, plot.x0, plot.x1);
  const yOf = echelleLineaire(0, yMax, plot.y1, plot.y0);

  let prev = 0;
  for (const b of BANDES_GAP) {
    const haut = Math.min(b.max === Infinity ? yMax : b.max, yMax);
    if (haut > prev) {
      bande(svg, plot, yOf(prev), yOf(haut), b.className);
    }
    prev = haut;
  }

  axes(svg, plot, {
    xTicks: ticksLog(xMin, xMax, xOf),
    yTicks: ticksLin(0, yMax, yOf),
    xLabel: 'n',
    yLabel: 'gap %',
    logX: true,
  });

  const showPts = summary._gapShowPoints === true;
  for (const s of series) {
    const stroke = COULEURS[s.solver] || 'var(--bleu)';
    // bande P50–P95
    for (let i = 0; i < s.points.length - 1; i++) {
      const a = s.points[i];
      const c = s.points[i + 1];
      const poly = el('polygon', {
        points: [
          `${xOf(a.size_n)},${yOf(a.p05)}`,
          `${xOf(c.size_n)},${yOf(c.p05)}`,
          `${xOf(c.size_n)},${yOf(c.p95)}`,
          `${xOf(a.size_n)},${yOf(a.p95)}`,
        ].join(' '),
        class: 'bande-ic',
        fill: stroke,
        opacity: 0.15,
      });
      svg.appendChild(poly);
    }
    ligne(svg, s.points.map((p) => ({ x: xOf(p.size_n), y: yOf(p.p50) })), {
      className: 'courbe',
      stroke,
    });
    if (showPts) {
      for (const p of s.points) {
        const c = el('circle', {
          cx: xOf(p.size_n), cy: yOf(p.p50), r: 3, class: 'pt', fill: stroke,
        });
        const title = el('title');
        title.textContent = `${s.solver} · n=${fmtNombre(p.size_n, 0)} · P50=${fmtNombre(p.p50)}`;
        c.appendChild(title);
        svg.appendChild(c);
      }
    }
  }

  const rows = series.flatMap((s) => s.points.map((p) =>
    `<tr><td>${s.solver}</td><td>${fmtNombre(p.size_n, 0)}</td>
     <td>${fmtNombre(p.p50)}</td><td>${fmtNombre(p.p05)}</td>
     <td>${fmtNombre(p.p95)}</td><td>${p.n}</td></tr>`));

  const bloc = document.createElement('div');
  const aide = document.createElement('p');
  aide.className = 'aide';
  aide.textContent = t('bandeGap');
  bloc.appendChild(aide);

  const chk = document.createElement('label');
  chk.className = 'aide';
  chk.innerHTML = `<input type="checkbox" id="gap-points"> ${t('afficherPoints')}`;
  bloc.appendChild(chk);

  const tableHost = document.createElement('div');
  bloc.appendChild(tableHost);
  hostTable.replaceChildren(bloc);

  rendreTableauSecours(tableHost, {
    caption: t('tableauSecours'),
    thead: `<tr><th>solveur</th><th>n</th><th>P50</th><th>P05</th><th>P95</th><th>n bin</th></tr>`,
    rows,
  });

  chk.querySelector('input').addEventListener('change', (ev) => {
    summary._gapShowPoints = ev.target.checked;
    rendreGap(hostGraph, hostTable, summary, filtres);
  });
  if (showPts) chk.querySelector('input').checked = true;
}
