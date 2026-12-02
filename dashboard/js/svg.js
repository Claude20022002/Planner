/**
 * Helpers SVG écrits à la main (aucun CDN).
 */

const NS = 'http://www.w3.org/2000/svg';

/** @param {string} tag @param {Record<string, string|number>} [attrs] */
export function el(tag, attrs = {}) {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v !== undefined && v !== null) node.setAttribute(k, String(v));
  }
  return node;
}

/**
 * @param {HTMLElement} host
 * @param {{ w?: number, h?: number, pad?: number }} [opt]
 */
export function cadre(host, opt = {}) {
  const w = opt.w ?? 640;
  const h = opt.h ?? 360;
  const pad = opt.pad ?? { l: 56, r: 16, t: 16, b: 44 };
  host.replaceChildren();
  const svg = el('svg', {
    viewBox: `0 0 ${w} ${h}`,
    width: '100%',
    height: '100%',
    role: 'img',
    'aria-hidden': 'false',
  });
  host.appendChild(svg);
  const plot = {
    x0: pad.l,
    y0: pad.t,
    x1: w - pad.r,
    y1: h - pad.b,
    w: w - pad.l - pad.r,
    h: h - pad.t - pad.b,
  };
  return { svg, plot, w, h };
}

export function echelleLineaire(min, max, a, b) {
  const d = max - min || 1;
  return (v) => a + ((v - min) / d) * (b - a);
}

export function echelleLog(min, max, a, b) {
  const lo = Math.log10(Math.max(min, 1e-12));
  const hi = Math.log10(Math.max(max, 1e-12));
  const d = hi - lo || 1;
  return (v) => a + ((Math.log10(Math.max(v, 1e-12)) - lo) / d) * (b - a);
}

/** Axes + ticks. */
export function axes(svg, plot, {
  xTicks = [], yTicks = [], xLabel = '', yLabel = '', logX = false, logY = false,
} = {}) {
  const g = el('g', { class: 'axes' });
  g.appendChild(el('line', {
    x1: plot.x0, y1: plot.y1, x2: plot.x1, y2: plot.y1, class: 'axe',
  }));
  g.appendChild(el('line', {
    x1: plot.x0, y1: plot.y0, x2: plot.x0, y2: plot.y1, class: 'axe',
  }));
  for (const t of xTicks) {
    g.appendChild(el('line', {
      x1: t.pos, y1: plot.y1, x2: t.pos, y2: plot.y1 + 4, class: 'tick',
    }));
    const lab = el('text', {
      x: t.pos, y: plot.y1 + 18, 'text-anchor': 'middle', class: 'tick-label',
    });
    lab.textContent = t.label;
    g.appendChild(lab);
  }
  for (const t of yTicks) {
    g.appendChild(el('line', {
      x1: plot.x0 - 4, y1: t.pos, x2: plot.x0, y2: t.pos, class: 'tick',
    }));
    g.appendChild(el('line', {
      x1: plot.x0, y1: t.pos, x2: plot.x1, y2: t.pos, class: 'grille',
    }));
    const lab = el('text', {
      x: plot.x0 - 8, y: t.pos + 4, 'text-anchor': 'end', class: 'tick-label',
    });
    lab.textContent = t.label;
    g.appendChild(lab);
  }
  if (xLabel) {
    const xl = el('text', {
      x: (plot.x0 + plot.x1) / 2, y: plot.y1 + 36, 'text-anchor': 'middle', class: 'axe-label',
    });
    xl.textContent = xLabel + (logX ? ' (log)' : '');
    g.appendChild(xl);
  }
  if (yLabel) {
    const yl = el('text', {
      x: 14, y: (plot.y0 + plot.y1) / 2, 'text-anchor': 'middle',
      transform: `rotate(-90 14 ${(plot.y0 + plot.y1) / 2})`, class: 'axe-label',
    });
    yl.textContent = yLabel + (logY ? ' (log)' : '');
    g.appendChild(yl);
  }
  svg.appendChild(g);
  return g;
}

export function ticksLog(min, max, versPos, n = 5) {
  const lo = Math.log10(Math.max(min, 1e-12));
  const hi = Math.log10(Math.max(max, 1e-12));
  const out = [];
  for (let i = 0; i <= n; i++) {
    const v = 10 ** (lo + ((hi - lo) * i) / n);
    out.push({ pos: versPos(v), label: fmtCourt(v) });
  }
  return out;
}

export function ticksLin(min, max, versPos, n = 5) {
  const out = [];
  for (let i = 0; i <= n; i++) {
    const v = min + ((max - min) * i) / n;
    out.push({ pos: versPos(v), label: fmtCourt(v) });
  }
  return out;
}

function fmtCourt(v) {
  if (v === null || Number.isNaN(v)) return '—';
  if (Math.abs(v) >= 1000 || (Math.abs(v) > 0 && Math.abs(v) < 0.01)) {
    return v.toExponential(1);
  }
  return String(Math.round(v * 100) / 100);
}

/** Nuage de points. */
export function points(svg, pts, { className = 'point', r = 2.5 } = {}) {
  const g = el('g', { class: className });
  for (const p of pts) {
    g.appendChild(el('circle', {
      cx: p.x, cy: p.y, r, class: 'pt', 'data-solver': p.solver || '',
    }));
  }
  svg.appendChild(g);
  return g;
}

/** Polyligne. */
export function ligne(svg, pts, { className = 'courbe', stroke } = {}) {
  if (pts.length < 2) return null;
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p.x},${p.y}`).join(' ');
  const attrs = { d, class: className, fill: 'none' };
  if (stroke) attrs.stroke = stroke;
  const path = el('path', attrs);
  svg.appendChild(path);
  return path;
}

/** Bande horizontale (y0–y1 en coords plot). */
export function bande(svg, plot, yHaut, yBas, className) {
  const rect = el('rect', {
    x: plot.x0,
    y: Math.min(yHaut, yBas),
    width: plot.w,
    height: Math.abs(yBas - yHaut),
    class: className,
  });
  svg.appendChild(rect);
  return rect;
}
