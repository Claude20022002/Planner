/**
 * Point d’entrée du tableau de bord MOT-14 (hors ligne, modules ES).
 */
import { optionsDepuis } from './js/filtres.js';
import { t, basculerLangue, setLangue, getLangue } from './js/i18n.js';
import { rendreScore } from './js/score.js';
import { rendreTemps } from './js/vues/temps.js';
import { rendreAnytime } from './js/vues/anytime.js';
import { rendreGap } from './js/vues/gap.js';
import { rendreMemoire } from './js/vues/memoire.js';
import { rendreComparaison } from './js/vues/comparaison.js';
import { rendreReussite } from './js/vues/reussite.js';

const VUES = {
  temps: { rendre: rendreTemps, titre: 'vueTemps' },
  anytime: { rendre: rendreAnytime, titre: 'vueAnytime' },
  gap: { rendre: rendreGap, titre: 'vueGap' },
  memoire: { rendre: rendreMemoire, titre: 'vueMemoire' },
  comparaison: { rendre: rendreComparaison, titre: 'vueComparaison' },
  reussite: { rendre: rendreReussite, titre: 'vueReussite' },
};

let vueCourante = 'temps';
let summary = null;

function lireFiltres() {
  const form = document.getElementById('form-filtres');
  const fd = new FormData(form);
  return {
    scenario: fd.get('scenario') || '',
    tension: fd.get('tension') || '',
    solver: fd.get('solver') || '',
    threads: fd.get('threads') || '',
    profile: fd.get('profile') || '',
  };
}

function peuplerSelect(id, valeurs, tousLabel) {
  const sel = document.getElementById(id);
  const courant = sel.value;
  sel.replaceChildren();
  const o0 = document.createElement('option');
  o0.value = '';
  o0.textContent = tousLabel;
  sel.appendChild(o0);
  for (const v of valeurs) {
    const o = document.createElement('option');
    o.value = String(v);
    o.textContent = String(v);
    sel.appendChild(o);
  }
  if ([...sel.options].some((o) => o.value === courant)) sel.value = courant;
}

function appliquerTextes() {
  document.getElementById('titre-page').textContent = t('titre');
  document.getElementById('sous-titre').textContent = t('sousTitre');
  document.getElementById('bandeau-fictif').textContent = t('bandeauFictif');
  document.getElementById('titre-filtres').textContent = t('filtres');
  document.getElementById('titre-env').textContent = t('environnement');
  document.getElementById('titre-hyp').textContent = t('hypotheses');
  document.getElementById('titre-def').textContent = t('definitions');
  document.getElementById('btn-lang').textContent = t('lang');
  const theme = document.documentElement.getAttribute('data-theme');
  const btnTheme = document.getElementById('btn-theme');
  const sombre = theme === 'sombre' ||
    (!theme && window.matchMedia('(prefers-color-scheme: dark)').matches);
  btnTheme.textContent = sombre ? t('themeClair') : t('themeSombre');
  btnTheme.setAttribute('aria-pressed', sombre ? 'true' : 'false');

  document.querySelectorAll('.onglet').forEach((btn) => {
    const cle = VUES[btn.dataset.vue]?.titre;
    if (cle) btn.textContent = t(cle);
  });
  document.getElementById('titre-vue').textContent = t(VUES[vueCourante].titre);
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.getAttribute('data-i18n'));
  });
}

function rendreMeta() {
  const env = summary.environment || {};
  const dl = document.getElementById('env-dl');
  const pairs = [
    ['CPU', env.cpu],
    ['Cœurs', env.cores],
    ['RAM (Go)', env.ram_gb],
    ['OS', env.os],
    ['Python', env.python],
    ['Solveur', env.solver_version],
    ['git', env.git_sha],
    ['image', env.image_digest],
  ];
  dl.innerHTML = pairs.map(([k, v]) =>
    `<dt>${k}</dt><dd>${v == null || v === '' ? '—' : v}</dd>`).join('');

  const hyp = document.getElementById('liste-hypotheses');
  hyp.innerHTML = (summary.hypotheses || []).map((h) =>
    `<li><strong>${h.id}</strong> · ${h.verdict} — ${h.label}
     <br><span class="aide">${h.evidence}</span></li>`).join('');

  const def = document.getElementById('liste-definitions');
  def.innerHTML = (summary.definitions || []).map((d) =>
    `<dt>${d.term}</dt><dd>${d.text}</dd>`).join('');
}

function rafraichirVue() {
  const t0 = performance.now();
  const filtres = lireFiltres();
  const graph = document.getElementById('graphique');
  const table = document.getElementById('tableau-secours');
  VUES[vueCourante].rendre(graph, table, summary, filtres);
  document.getElementById('titre-vue').textContent = t(VUES[vueCourante].titre);
  const dt = performance.now() - t0;
  console.info(`[mot-14] vue=${vueCourante} en ${dt.toFixed(1)} ms · runs=${summary.runs?.length ?? 0}`);
}

function lireThemeStocke() {
  try {
    return localStorage.getItem('mot14-theme');
  } catch {
    return null;
  }
}

function ecrireThemeStocke(v) {
  try {
    localStorage.setItem('mot14-theme', v);
  } catch {
    /* file:// peut bloquer localStorage */
  }
}

function initTheme() {
  const stocke = lireThemeStocke();
  if (stocke === 'clair' || stocke === 'sombre') {
    document.documentElement.setAttribute('data-theme', stocke);
  }
}

function basculerTheme() {
  const actuel = document.documentElement.getAttribute('data-theme');
  const prefSombre = window.matchMedia('(prefers-color-scheme: dark)').matches;
  let suivant;
  if (actuel === 'sombre') suivant = 'clair';
  else if (actuel === 'clair') suivant = 'sombre';
  else suivant = prefSombre ? 'clair' : 'sombre';
  document.documentElement.setAttribute('data-theme', suivant);
  ecrireThemeStocke(suivant);
  appliquerTextes();
}

function demarrer() {
  summary = window.__SUMMARY__;
  if (!summary || summary.schema_version !== 'summary.v1') {
    document.body.innerHTML = '<p role="alert">summary.v1 manquant — lancez empaqueter.mjs</p>';
    return;
  }

  const bandeau = document.getElementById('bandeau-fictif');
  if (summary.synthetic) {
    bandeau.hidden = false;
    bandeau.textContent = t('bandeauFictif');
  }

  initTheme();
  const opts = optionsDepuis(summary);
  peuplerSelect('f-scenario', opts.scenarios, t('tous'));
  peuplerSelect('f-tension', opts.tensions, t('tous'));
  peuplerSelect('f-solver', opts.solvers, t('tous'));
  peuplerSelect('f-threads', opts.threads, t('tous'));
  peuplerSelect('f-profile', opts.profiles, t('tous'));

  rendreScore(document.getElementById('score'), summary);
  rendreMeta();
  appliquerTextes();
  rafraichirVue();

  document.getElementById('form-filtres').addEventListener('change', rafraichirVue);
  document.getElementById('btn-theme').addEventListener('click', basculerTheme);
  document.getElementById('btn-lang').addEventListener('click', () => {
    basculerLangue();
    document.documentElement.lang = getLangue();
    peuplerSelect('f-scenario', opts.scenarios, t('tous'));
    peuplerSelect('f-tension', opts.tensions, t('tous'));
    peuplerSelect('f-solver', opts.solvers, t('tous'));
    peuplerSelect('f-threads', opts.threads, t('tous'));
    peuplerSelect('f-profile', opts.profiles, t('tous'));
    rendreScore(document.getElementById('score'), summary);
    appliquerTextes();
    rafraichirVue();
  });

  document.querySelectorAll('.onglet').forEach((btn) => {
    btn.addEventListener('click', () => {
      vueCourante = btn.dataset.vue;
      document.querySelectorAll('.onglet').forEach((b) => {
        b.setAttribute('aria-selected', b === btn ? 'true' : 'false');
      });
      rafraichirVue();
    });
  });
}

setLangue('fr');
demarrer();
