/**
 * Génère un summary.v1 fictif (10 000 runs) pour le tableau de bord hors ligne.
 * Graine fixe ; synthetic: true. Aucun appel réseau.
 */
import { createHash } from 'node:crypto';

const GRAINE = 20261202;
const N_RUNS = 10_000;
const SOLVEURS = ['planner', 'cpsat', 'highs', 'ortools'];
const SCENARIOS = ['S1-easy', 'S2-medium', 'S3-hard', 'S4-stress'];
const TENSIONS = ['low', 'mid', 'high', null];
const PROFILS = ['core', 'full'];
const FILS = [1, 4, 8];
const STATUTS = ['optimal', 'feasible', 'infeasible', 'timeout', 'error', 'unknown'];

/** PRNG déterministe (mulberry32). */
function prng(graine) {
  let t = graine >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function pick(rnd, arr) {
  return arr[Math.floor(rnd() * arr.length)];
}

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

function round4(x) {
  return Math.round(x * 1e4) / 1e4;
}

function taillePourScenario(scenario, rnd) {
  const base = { 'S1-easy': 1e5, 'S2-medium': 5e6, 'S3-hard': 8e7, 'S4-stress': 4e8 }[scenario] || 1e6;
  return Math.round(base * (0.7 + rnd() * 0.6));
}

function tempsPour(sizeN, solver, threads, rnd) {
  const a = { planner: 2e-7, cpsat: 1.2e-7, highs: 8e-8, ortools: 1.5e-7 }[solver] || 1e-7;
  const b = { planner: 0.85, cpsat: 0.9, highs: 0.95, ortools: 0.88 }[solver] || 0.9;
  const scale = 1 / Math.sqrt(threads);
  const bruit = 0.6 + rnd() * 0.8;
  return Math.max(0.01, a * sizeN ** b * scale * bruit);
}

/**
 * @returns {object} summary.v1
 */
export function genererDonneesFactices() {
  const rnd = prng(GRAINE);
  const runs = [];
  const fitParams = {};

  for (const solver of SOLVEURS) {
    for (const threads of FILS) {
      for (const profile of PROFILS) {
        if (solver !== 'cpsat' && profile === 'full') continue;
        const a = { planner: 2e-7, cpsat: 1.2e-7, highs: 8e-8, ortools: 1.5e-7 }[solver];
        const b = { planner: 0.85, cpsat: 0.9, highs: 0.95, ortools: 0.88 }[solver];
        fitParams[`${solver}|${threads}|${profile}`] = { a, b };
      }
    }
  }

  for (let i = 0; i < N_RUNS; i++) {
    const scenario = pick(rnd, SCENARIOS);
    const tension = pick(rnd, TENSIONS);
    let solver = pick(rnd, SOLVEURS);
    let profile = pick(rnd, PROFILS);
    if (solver !== 'cpsat' && profile === 'full') profile = 'core';
    const threads = pick(rnd, FILS);
    const size_n = taillePourScenario(scenario, rnd);
    const seed = 1000 + (i % 9000);
    let t_total = tempsPour(size_n, solver, threads, rnd);
    let status = pick(rnd, [
      'optimal', 'optimal', 'feasible', 'feasible', 'feasible',
      'timeout', 'infeasible', 'error', 'unknown',
    ]);
    const invalid = status === 'feasible' && rnd() < 0.02;
    if (status === 'timeout' || status === 'error' || status === 'unknown') {
      t_total = t_total * (8 + rnd() * 4);
    }
    const t_first =
      status === 'optimal' || status === 'feasible'
        ? round4(t_total * (0.2 + rnd() * 0.5))
        : null;
    let gap = null;
    if (status === 'optimal') gap = round4(rnd() * 0.5);
    else if (status === 'feasible') gap = round4(0.5 + rnd() * 12);
    else if (rnd() > 0.4) gap = null;

    runs.push({
      run_id: `synth-${String(i + 1).padStart(5, '0')}`,
      scenario,
      tension,
      solver,
      threads,
      profile,
      seed,
      size_n,
      t_total: round4(t_total),
      t_first,
      gap,
      status,
      invalid,
      peak_rss_mb: round4(80 + Math.log10(size_n + 1) * 40 + rnd() * 30),
    });
  }

  const aggregates = agreger(runs, rnd);
  const fits = Object.entries(fitParams).map(([key, { a, b }]) => {
    const [solver, threads, profile] = key.split('|');
    return {
      solver,
      threads: Number(threads),
      profile,
      a,
      b: ic(b, 40, rnd),
    };
  });

  const anytime = construireAnytime(runs, rnd);
  const performance_profiles = construireProfils(runs, rnd);

  return {
    schema_version: 'summary.v1',
    generated_at: '2026-12-02T22:00:00Z',
    synthetic: true,
    environment: {
      cpu: 'Synthetic CPU (fake)',
      cores: 8,
      ram_gb: 32,
      os: 'Windows 10 (synthetic)',
      python: '3.13.0',
      solver_version: 'planner-synth-0',
      git_sha: createHash('sha256').update(String(GRAINE)).digest('hex').slice(0, 12),
      image_digest: 'sha256:synthetic000',
      libraries: { ortools: '9.10', highs: '1.7' },
    },
    protocol: {
      sha: null,
      frozen_at: null,
      n_runs: N_RUNS,
      epsilon: 1e-9,
    },
    score: {
      total: ic(72.4, N_RUNS, rnd),
      criteria: [
        { id: 'speed', label: 'Rapidité', weight: 0.25, score: ic(78.1, N_RUNS, rnd) },
        { id: 'precision', label: 'Précision', weight: 0.2, score: ic(81.0, N_RUNS, rnd) },
        { id: 'complexity', label: 'Complexité', weight: 0.15, score: ic(65.2, N_RUNS, rnd) },
        { id: 'stability', label: 'Stabilité', weight: 0.2, score: ic(70.5, N_RUNS, rnd) },
        { id: 'decision', label: 'Qualité de décision', weight: 0.2, score: ic(68.8, N_RUNS, rnd) },
      ],
    },
    gate: {
      status: 'NON ÉVALUÉ',
      violations: 0,
      invalid_runs: runs.filter((r) => r.invalid).length,
    },
    hypotheses: [
      {
        id: 'H1',
        label: 'Le solveur Planner reste sous la cible P95 sur S1–S2',
        verdict: 'non concluante',
        evidence: 'Données fictives — à remplacer après campagne.',
      },
      {
        id: 'H2',
        label: 'Le gap unifié médian reste sous 5 % en profil core',
        verdict: 'non concluante',
        evidence: 'Données fictives — à remplacer après campagne.',
      },
    ],
    aggregates,
    runs,
    fits,
    anytime,
    performance_profiles,
    definitions: [
      { term: 'P50 / P95', text: 'Quantiles par interpolation linéaire.' },
      { term: 'PAR10', text: 'Temps, ou 10× la limite si timeout / unknown / error / invalid.' },
      { term: 'Gap', text: '|S − B| / max(|S|, ε) × 100 ; null sans borne.' },
      { term: 'Porte', text: 'FIABLE / NON FIABLE / NON ÉVALUÉ — NON FIABLE prime sur la note.' },
    ],
  };
}

function agreger(runs, rnd) {
  const map = new Map();
  for (const r of runs) {
    const key = [r.scenario, r.tension ?? '∅', r.solver, r.threads, r.profile].join('|');
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(r);
  }
  const out = [];
  for (const [key, group] of map) {
    const [scenario, tensionRaw, solver, threads, profile] = key.split('|');
    const times = group.map((g) => g.t_total).filter((t) => t != null).sort((a, b) => a - b);
    const gaps = group.map((g) => g.gap).filter((g) => g != null).sort((a, b) => a - b);
    const ok = group.filter((g) => !g.invalid && (g.status === 'optimal' || g.status === 'feasible'));
    const p50 = quantile(times, 0.5);
    const p95 = quantile(times, 0.95);
    const geo = geoShifted(times);
    const par10 = mean(times.map((t, i) => {
      const g = group[i];
      const bad = !g || g.invalid || ['timeout', 'unknown', 'error'].includes(g.status);
      return bad ? t * 10 : t;
    }));
    out.push({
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
      p50: ic(p50, times.length, rnd),
      p95: ic(p95, times.length, rnd),
      geo_shifted: ic(geo, times.length, rnd),
      par10: ic(par10, times.length, rnd),
      gap_p50: ic(quantile(gaps, 0.5), gaps.length, rnd),
      gap_p95: ic(quantile(gaps, 0.95), gaps.length, rnd),
    });
  }
  return out;
}

function construireAnytime(runs, rnd) {
  const keys = new Set();
  const out = [];
  for (const r of runs) {
    const k = `${r.scenario}|${r.solver}|${r.threads}|${r.profile}`;
    if (keys.has(k)) continue;
    keys.add(k);
    const points = [0.1, 0.5, 1, 2, 5, 10, 30, 60].map((t) => ({
      t,
      gap: ic(Math.max(0, 20 / Math.sqrt(t) + rnd() * 2), 20, rnd),
      feasible_rate: round4(Math.min(1, 0.3 + Math.log10(t + 1) * 0.35 + rnd() * 0.05)),
    }));
    out.push({
      scenario: r.scenario,
      solver: r.solver,
      threads: r.threads,
      profile: r.profile,
      points,
    });
    if (out.length >= 48) break;
  }
  return out;
}

function construireProfils(runs, rnd) {
  const solvers = [...new Set(runs.map((r) => `${r.solver}|${r.threads}|${r.profile}`))];
  return solvers.slice(0, 24).map((key) => {
    const [solver, threads, profile] = key.split('|');
    const points = [];
    let y = 0;
    for (let i = 0; i <= 20; i++) {
      const tau = 1 + (i / 20) * 9;
      y = Math.min(1, y + (0.04 + rnd() * 0.08));
      points.push([round4(tau), round4(y)]);
    }
    return { solver, threads: Number(threads), profile, points };
  });
}

function quantile(sorted, q) {
  if (!sorted.length) return null;
  const pos = (sorted.length - 1) * q;
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  if (lo === hi) return sorted[lo];
  return sorted[lo] * (hi - pos) + sorted[hi] * (pos - lo);
}

function mean(arr) {
  if (!arr.length) return null;
  return arr.reduce((a, b) => a + b, 0) / arr.length;
}

function geoShifted(arr) {
  if (!arr.length) return null;
  const m = arr.reduce((s, t) => s + Math.log(t + 1), 0) / arr.length;
  return Math.exp(m) - 1;
}
