/**
 * summary.v1 fictif pour le tableau hors ligne. Graine fixe ; synthetic: true.
 * Solveurs : planner, planner-fix, cpsat, highs, cbc. Plafond 300 lignes.
 */
import { createHash } from 'node:crypto';

const GRAINE = 20261202;
const N_RUNS = 10_000;
const SOLVEURS = ['planner', 'planner-fix', 'cpsat', 'highs', 'cbc'];
const SCENARIOS = ['S1-easy', 'S2-medium', 'S3-hard', 'S4-stress'];
const TENSIONS = ['low', 'mid', 'high', null];
const PROFILS = ['core', 'full'];
const FILS = [1, 2, 4, 8];

/** Critères du prompt chef (poids). */
export const CRITERES_NOTE = [
  { id: 'temps', label: 'Temps', weight: 20 },
  { id: 'qualite', label: 'Qualité', weight: 25 },
  { id: 'contraintes', label: 'Contraintes', weight: 20 },
  { id: 'scalabilite', label: 'Scalabilité', weight: 15 },
  { id: 'robustesse', label: 'Robustesse', weight: 10 },
  { id: 'reoptimisation', label: 'Réoptimisation', weight: 10 },
];

function prng(g) {
  let t = g >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

const pick = (rnd, arr) => arr[Math.floor(rnd() * arr.length)];
const round4 = (x) => Math.round(x * 1e4) / 1e4;

function ic(value, n, rnd) {
  if (value == null || n === 0) return { value: null, lo: null, hi: null, n };
  const spread = Math.abs(value) * (0.05 + rnd() * 0.1) + 0.01;
  return {
    value: round4(value),
    lo: round4(Math.max(0, value - spread)),
    hi: round4(value + spread),
    n,
  };
}

function taillePour(scenario, rnd) {
  const base = { 'S1-easy': 1e5, 'S2-medium': 5e6, 'S3-hard': 8e7, 'S4-stress': 4e8 }[scenario] || 1e6;
  return Math.round(base * (0.7 + rnd() * 0.6));
}

function tempsPour(sizeN, solver, threads, rnd) {
  const a = { planner: 2e-7, 'planner-fix': 1.8e-7, cpsat: 1.2e-7, highs: 8e-8, cbc: 2.5e-7 }[solver] || 1e-7;
  const b = { planner: 0.85, 'planner-fix': 0.84, cpsat: 0.9, highs: 0.95, cbc: 0.92 }[solver] || 0.9;
  return Math.max(0.01, a * sizeN ** b / Math.sqrt(threads) * (0.6 + rnd() * 0.8));
}

function quantile(sorted, q) {
  if (!sorted.length) return null;
  const pos = (sorted.length - 1) * q;
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  return lo === hi ? sorted[lo] : sorted[lo] * (hi - pos) + sorted[hi] * (pos - lo);
}

function mean(arr) {
  return arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : null;
}

function geoShifted(arr) {
  if (!arr.length) return null;
  return Math.exp(arr.reduce((s, t) => s + Math.log(t + 1), 0) / arr.length) - 1;
}

function agreger(runs, rnd) {
  const map = new Map();
  for (const r of runs) {
    const key = [r.scenario, r.tension ?? '∅', r.solver, r.threads, r.profile].join('|');
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(r);
  }
  return [...map].map(([key, group]) => {
    const [scenario, tensionRaw, solver, threads, profile] = key.split('|');
    const times = group.map((g) => g.t_total).filter((t) => t != null).sort((a, b) => a - b);
    const gaps = group.map((g) => g.gap).filter((g) => g != null).sort((a, b) => a - b);
    const ok = group.filter((g) => !g.invalid && (g.status === 'optimal' || g.status === 'feasible'));
    return {
      scenario,
      tension: tensionRaw === '∅' ? null : tensionRaw,
      solver,
      threads: Number(threads),
      profile,
      n_runs: group.length,
      n_gap: gaps.length,
      n_invalid: group.filter((g) => g.invalid).length,
      hard_total: group.filter((g) => g.status === 'infeasible').length,
      size_n: round4(mean(group.map((g) => g.size_n))),
      peak_rss_mb: round4(mean(group.map((g) => g.peak_rss_mb).filter((x) => x != null))),
      target_p95: scenario === 'S1-easy' ? 30 : scenario === 'S2-medium' ? 120 : null,
      success_rate: ic(ok.length / group.length, group.length, rnd),
      p50: ic(quantile(times, 0.5), times.length, rnd),
      p95: ic(quantile(times, 0.95), times.length, rnd),
      geo_shifted: ic(geoShifted(times), times.length, rnd),
      par10: ic(mean(times), times.length, rnd),
      gap_p50: ic(quantile(gaps, 0.5), gaps.length, rnd),
      gap_p95: ic(quantile(gaps, 0.95), gaps.length, rnd),
    };
  });
}

/** @returns {object} summary.v1 */
export function genererDonneesFactices(options = {}) {
  const nRuns = options.nRuns ?? N_RUNS;
  const rnd = prng(GRAINE);
  const runs = [];
  const fitParams = {};

  for (const solver of SOLVEURS) {
    for (const threads of FILS) {
      for (const profile of PROFILS) {
        if (solver !== 'cpsat' && profile === 'full') continue;
        const a = { planner: 2e-7, 'planner-fix': 1.8e-7, cpsat: 1.2e-7, highs: 8e-8, cbc: 2.5e-7 }[solver];
        const b = { planner: 0.85, 'planner-fix': 0.84, cpsat: 0.9, highs: 0.95, cbc: 0.92 }[solver];
        fitParams[`${solver}|${threads}|${profile}`] = { a, b };
      }
    }
  }

  for (let i = 0; i < nRuns; i++) {
    const scenario = pick(rnd, SCENARIOS);
    const tension = pick(rnd, TENSIONS);
    let solver = pick(rnd, SOLVEURS);
    let profile = pick(rnd, PROFILS);
    if (solver !== 'cpsat' && profile === 'full') profile = 'core';
    const threads = pick(rnd, FILS);
    const size_n = taillePour(scenario, rnd);
    let t_total = tempsPour(size_n, solver, threads, rnd);
    let status = pick(rnd, [
      'optimal', 'optimal', 'feasible', 'feasible', 'feasible',
      'timeout', 'infeasible', 'error', 'unknown',
    ]);
    const invalid = status === 'feasible' && rnd() < 0.02;
    if (['timeout', 'error', 'unknown'].includes(status)) t_total *= 8 + rnd() * 4;
    const t_first = (status === 'optimal' || status === 'feasible')
      ? round4(t_total * (0.2 + rnd() * 0.5)) : null;
    let gap = null;
    if (status === 'optimal') gap = round4(rnd() * 0.5);
    else if (status === 'feasible') gap = round4(0.5 + rnd() * 12);
    runs.push({
      run_id: `synth-${String(i + 1).padStart(5, '0')}`,
      scenario, tension, solver, threads, profile,
      seed: 1000 + (i % 9000),
      size_n,
      t_total: round4(t_total),
      t_first,
      gap,
      status,
      invalid,
      peak_rss_mb: round4(80 + Math.log10(size_n + 1) * 40 + rnd() * 30),
    });
  }

  const nInvalid = runs.filter((r) => r.invalid).length;
  const criteria = CRITERES_NOTE.map((c) => ({
    ...c,
    score: ic(55 + rnd() * 30, nRuns, rnd),
  }));
  const totalW = CRITERES_NOTE.reduce((s, c) => s + c.weight, 0);
  const totalVal = criteria.reduce((s, c) => s + (c.score.value ?? 0) * c.weight, 0) / totalW;

  const anytime = [];
  const seen = new Set();
  for (const r of runs) {
    const k = `${r.scenario}|${r.solver}|${r.threads}|${r.profile}`;
    if (seen.has(k)) continue;
    seen.add(k);
    anytime.push({
      scenario: r.scenario, solver: r.solver, threads: r.threads, profile: r.profile,
      points: [0.1, 0.5, 1, 2, 5, 10, 30, 60].map((t) => ({
        t,
        gap: ic(Math.max(0, 20 / Math.sqrt(t) + rnd() * 2), 20, rnd),
        feasible_rate: round4(Math.min(1, 0.3 + Math.log10(t + 1) * 0.35 + rnd() * 0.05)),
      })),
    });
    if (anytime.length >= 48) break;
  }

  const performance_profiles = Object.keys(fitParams).slice(0, 24).map((key) => {
    const [solver, threads, profile] = key.split('|');
    let y = 0;
    const points = [];
    for (let i = 0; i <= 20; i++) {
      y = Math.min(1, y + (0.04 + rnd() * 0.08));
      points.push([round4(1 + (i / 20) * 9), round4(y)]);
    }
    return { solver, threads: Number(threads), profile, points };
  });

  return {
    schema_version: 'summary.v1',
    generated_at: '2026-12-02T22:00:00Z',
    synthetic: true,
    environment: {
      cpu: 'Synthetic CPU (fake)', cores: 8, ram_gb: 32,
      os: 'Windows 10 (synthetic)', python: '3.13.0',
      solver_version: 'planner-synth-0',
      git_sha: createHash('sha256').update(String(GRAINE)).digest('hex').slice(0, 12),
      image_digest: 'sha256:synthetic000',
      libraries: { ortools: '9.10', highs: '1.7' },
    },
    protocol: { sha: null, frozen_at: null, n_runs: nRuns, epsilon: 1e-9 },
    score: {
      total: ic(totalVal, nRuns, rnd),
      criteria,
    },
    gate: {
      status: nInvalid > 0 ? 'NON FIABLE' : 'NON ÉVALUÉ',
      violations: 0,
      invalid_runs: nInvalid,
    },
    hypotheses: [
      {
        id: 'H1',
        label: 'Le solveur Planner reste sous la cible P95 sur S1–S2',
        verdict: 'non concluante',
        evidence: 'Données fictives — à remplacer après campagne.',
      },
    ],
    aggregates: agreger(runs, rnd),
    runs,
    fits: Object.entries(fitParams).map(([key, { a, b }]) => {
      const [solver, threads, profile] = key.split('|');
      return { solver, threads: Number(threads), profile, a, b: ic(b, 40, rnd) };
    }),
    anytime,
    performance_profiles,
    definitions: [
      { term: 'P50 / P95', text: 'Quantiles par interpolation linéaire.' },
      { term: 'Gap', text: '|S − B| / max(|S|, ε) × 100 ; null sans borne.' },
      { term: 'Porte', text: 'NON FIABLE prime sur la note dès qu’il y a des runs invalides.' },
    ],
  };
}

/** Résumé court pour l’ouverture directe (< 50 Ko une fois empaqueté). */
export function genererResumeCourt() {
  const s = genererDonneesFactices({ nRuns: 36 });
  // alléger : garder un échantillon de runs + agrégats utiles
  s.runs = s.runs.slice(0, 36);
  s.anytime = s.anytime.slice(0, 8);
  s.performance_profiles = s.performance_profiles.slice(0, 6);
  s.fits = s.fits.slice(0, 12);
  s.aggregates = s.aggregates.slice(0, 24);
  s.protocol.n_runs = s.runs.length;
  return s;
}
