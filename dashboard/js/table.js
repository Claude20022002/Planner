/**
 * Tableau de secours repliable (details) et paginé par 25.
 */
import { t } from './i18n.js';

const PAGE = 25;

/**
 * @param {HTMLElement} host
 * @param {{ caption: string, thead: string, rows: string[], open?: boolean }} opt
 */
export function rendreTableauSecours(host, opt) {
  const rows = opt.rows || [];
  const total = rows.length;
  const pages = Math.max(1, Math.ceil(total / PAGE));
  let page = 0;

  const wrap = document.createElement('div');
  wrap.className = 'secours-wrap';

  const details = document.createElement('details');
  details.className = 'secours-details';
  if (opt.open) details.open = true;

  const summary = document.createElement('summary');
  summary.textContent = `${opt.caption} (${total})`;
  details.appendChild(summary);

  const zone = document.createElement('div');
  zone.className = 'secours-zone';
  details.appendChild(zone);
  wrap.appendChild(details);

  function peindre() {
    const slice = rows.slice(page * PAGE, page * PAGE + PAGE);
    zone.innerHTML = `
      <table class="secours">
        <thead>${opt.thead}</thead>
        <tbody>${slice.join('') || '<tr><td>—</td></tr>'}</tbody>
      </table>
      <nav class="secours-nav" aria-label="${t('tableauSecours')}">
        <button type="button" class="btn-page" data-dir="-1" ${page <= 0 ? 'disabled' : ''}>‹</button>
        <span class="secours-page">${page + 1} / ${pages}</span>
        <button type="button" class="btn-page" data-dir="1" ${page >= pages - 1 ? 'disabled' : ''}>›</button>
      </nav>`;
    zone.querySelectorAll('.btn-page').forEach((btn) => {
      btn.addEventListener('click', () => {
        page = Math.min(pages - 1, Math.max(0, page + Number(btn.dataset.dir)));
        peindre();
      });
    });
  }

  peindre();
  host.replaceChildren(wrap);
}
