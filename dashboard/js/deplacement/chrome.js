/**
 * Bascule clair/sombre et ligne de poids de la maquette.
 */
export function lierChrome() {
  const btn = document.getElementById('btn-theme');

  function themeActuel() {
    const attr = document.documentElement.getAttribute('data-theme');
    if (attr === 'sombre' || attr === 'clair') return attr;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'sombre' : 'clair';
  }

  function sync() {
    const sombre = themeActuel() === 'sombre';
    btn.textContent = sombre ? 'Clair' : 'Sombre';
    btn.setAttribute('aria-pressed', sombre ? 'true' : 'false');
  }

  btn.addEventListener('click', () => {
    const sombre = themeActuel() === 'sombre';
    document.documentElement.setAttribute('data-theme', sombre ? 'clair' : 'sombre');
    sync();
  });
  sync();

  const el = document.getElementById('poids-page');
  const ko = Number(el.dataset.poidsKo || '0');
  el.textContent = ko
    ? `Poids affiché (EP-19) · ${ko} Ko transférés estimés — fichiers de la maquette (mesure locale).`
    : 'Poids affiché (EP-19) · lancez outils/mesurer-poids-deplacement.mjs';
}
