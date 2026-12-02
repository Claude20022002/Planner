/**
 * Carte de score /100 et porte de fiabilité.
 */
import { t } from './i18n.js';
import { fmtIc, fmtNombre } from './format.js';

const ICONE = {
  'FIABLE': '✓',
  'NON FIABLE': '⚠',
  'NON ÉVALUÉ': '○',
};

/**
 * @param {HTMLElement} host
 * @param {object} summary
 */
export function rendreScore(host, summary) {
  const gate = summary.gate || { status: 'NON ÉVALUÉ', violations: 0, invalid_runs: 0 };
  const score = summary.score;
  const nonFiable = gate.status === 'NON FIABLE';

  const porteLabel =
    gate.status === 'NON FIABLE' ? t('porteNonFiable')
      : gate.status === 'FIABLE' ? t('porteFiable')
        : t('porteNonEvalue');

  const note = nonFiable
    ? '—'
    : (score?.total?.value == null ? '—' : fmtNombre(score.total.value, 1));

  const criteres = (score?.criteria || []).map((c) => `
    <li>
      <span class="critere-label">${escapeHtml(c.label)}
        <span class="poids">×${fmtNombre(c.weight, 2)}</span>
      </span>
      <span class="critere-val">${fmtIc(c.score, 1)}</span>
    </li>`).join('');

  host.innerHTML = `
    <section class="carte-score ${nonFiable ? 'suspendu' : ''}" aria-labelledby="titre-score">
      <h2 id="titre-score">${t('score')}</h2>
      <p class="note-totale" aria-live="polite">
        <span class="note-chiffre">${note}</span>
        <span class="note-sur">/100</span>
      </p>
      <p class="note-ic">${score?.total ? fmtIc(score.total, 1) : '—'}</p>
      <div class="porte porte-${slug(gate.status)}" role="status"
           aria-label="${t('porte')} : ${porteLabel}">
        <span class="porte-icone" aria-hidden="true">${ICONE[gate.status] || '○'}</span>
        <span class="porte-texte">
          <strong>${escapeHtml(porteLabel)}</strong>
          <span class="porte-meta">violations=${gate.violations} · invalid=${gate.invalid_runs}</span>
        </span>
      </div>
      <ul class="criteres">${criteres}</ul>
    </section>`;
}

function slug(s) {
  return String(s).toLowerCase().replace(/\s+/g, '-').replace(/é/g, 'e');
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
