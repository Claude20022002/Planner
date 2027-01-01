// Rôle : page des maquettes de l'expérience des quiz (QJE-19) : une partie à jouer, puis les planches. `?planche=<nom>&theme=sombre` n'en montre qu'une, pour les images.
/* global QUIZ, SEUIL, votesPar, partSondage, phraseSeuil, tableau, etudiant, prof, activitesSite, activitesTelephone */
const EN_COURS = { restant: 8, recues: 21, choix: 1 };
const FERME = { restant: 0, recues: 30, choix: 1 };
const fig = (titre, contenu, classe = '') => `<figure class="${classe}"><figcaption>${titre}</figcaption>${contenu}</figure>`;
const large = (titre, e, theme) => fig(titre, tableau(e, theme), 'large');

const PLANCHES = {
  'tableau-1': (t) => large('1. Avant le départ', { etape: 'attente' }, t) + large('2. La question, pendant que les réponses arrivent', { etape: 'question', ...EN_COURS }, t),
  'tableau-2': (t) => large('3. Vote fermé : ce que la classe a répondu', { etape: 'resultats', ...FERME }, t) + large('4. La bonne réponse', { etape: 'correction', ...FERME }, t),
  sondage: (t) => large('Sondage en direct : les barres avancent pendant le vote', { etape: 'sondage', restant: 8, recues: 19, montrees: 18 }, t)
    + fig('Prof, 3 réponses : pas encore de barres', prof({ etape: 'sondage', restant: 17, recues: 3, montrees: 0 }, t)) + fig('Prof, 19 réponses', prof({ etape: 'sondage', restant: 8, recues: 19, montrees: 18 }, t))
    + fig('Étudiant, avant d’avoir voté', etudiant({ etape: 'sondage', restant: 8, choix: 1 }, t)) + fig('Étudiant, après avoir voté', etudiant({ etape: 'sondage', restant: 8, envoyee: true, montrees: 18 }, t)),
  'tableau-3': (t) => large('5. Le classement', { etape: 'classement', ...FERME }, t) + large('6. La fin', { etape: 'fin', ...FERME }, t),
  'tableau-4': (t) => large('7. Un nuage de mots, après l’accord du prof (lot 1b)', { etape: 'nuage', ...FERME }, t) + large('8. Une association corrigée (lot 2)', { etape: 'association', ...FERME }, t),
  'tableau-5': (t) => large('9. La fin, quand le classement est éteint', { etape: 'finSansClassement', ...FERME }, t) + large('10. La fin d’un quiz d’avis', { etape: 'finAvis', ...FERME }, t)
    + fig('Étudiant, bonne réponse sans classement', etudiant({ etape: 'correction', ...FERME, sansClassement: true }, t)) + fig('Étudiant, fin sans classement', etudiant({ etape: 'finSansClassement' }, t)) + fig('Étudiant, fin d’un quiz d’avis', etudiant({ etape: 'finAvis' }, t)),
  etudiant: (t) => fig('1. Il a rejoint', etudiant({ etape: 'attente' }, t)) + fig('2. Il choisit', etudiant({ etape: 'question', ...EN_COURS }, t))
    + fig('3. Il a envoyé', etudiant({ etape: 'question', ...EN_COURS, envoyee: true }, t)) + fig('4. Vote fermé', etudiant({ etape: 'resultats', ...FERME }, t))
    + fig('5. Réponse juste', etudiant({ etape: 'correction', ...FERME }, t)) + fig('6. Réponse fausse', etudiant({ etape: 'correction', ...FERME, choix: 3 }, t))
    + fig('7. Le classement', etudiant({ etape: 'classement' }, t)) + fig('8. La fin', etudiant({ etape: 'fin' }, t)),
  prof: (t) => fig('1. Avant le départ', prof({ etape: 'attente' }, t)) + fig('2. Les réponses arrivent', prof({ etape: 'question', ...FERME, restant: 4 }, t))
    + fig('3. Vote fermé', prof({ etape: 'resultats', ...FERME }, t)) + fig('4. La bonne réponse', prof({ etape: 'correction', ...FERME }, t))
    + fig('5. Relire les mots avant de les montrer', prof({ etape: 'relire' }, t)),
  activites: (t) => fig('Sur le site', activitesSite(t)) + fig('Sur le téléphone', activitesTelephone(t)),
  contextes: (t) => fig('Étudiant, 320 px', etudiant({ etape: 'question', ...EN_COURS }, `${t} w320`)) + fig('Prof, 320 px', prof({ etape: 'question', ...FERME, restant: 4 }, `${t} w320`))
    + fig('Étudiant, texte à 200 %', etudiant({ etape: 'question', ...EN_COURS }, `${t} x2`)) + fig('Prof, texte à 200 %', prof({ etape: 'resultats', ...FERME }, `${t} x2`))
    + fig('Tableau, 320 px', `<div style="width:320px">${tableau({ etape: 'correction', ...FERME }, t)}</div>`)
    + fig('Tableau, page agrandie à 200 %', `<div style="width:640px">${tableau({ etape: 'question', ...EN_COURS }, t)}</div>`),
  ecole: () => large('Les couleurs d’une autre école', { etape: 'question', ...EN_COURS }, 'clair autre-ecole') + fig('Étudiant', etudiant({ etape: 'question', ...EN_COURS }, 'clair autre-ecole')),
};

const page = document.querySelector('[data-page]');
const demande = new URLSearchParams(location.search);

const partie = { etape: 'attente', restant: QUIZ.duree, recues: 0, choix: null, envoyee: false, theme: 'clair' };
let minuterie = null;

const dessiner = () => {
  document.querySelector('[data-joue]').innerHTML = `${tableau(partie, partie.theme)}${etudiant(partie, partie.theme)}${prof(partie, partie.theme)}`;
};

/** Un choix ou un envoi ne change que le téléphone de l'étudiant. */
const dessinerEtudiant = () => {
  document.querySelector('[data-joue] .tel').outerHTML = etudiant(partie, partie.theme);
};

/** Sondage : les barres et les nombres changent ensemble, sans redessiner l'écran. */
const avancerBarres = () => {
  if (partie.recues < SEUIL || partie.recues - partie.montrees < 2) return;
  partie.montrees = partie.recues;
  const voix = votesPar(partie.montrees);
  document.querySelectorAll('[data-joue] [data-sondage] > li').forEach((ligne, rang) => {
    const i = rang % voix.length;
    ligne.querySelector('.piste i').style.setProperty('--p', partSondage(voix[i], partie.montrees));
    ligne.querySelector('[data-voix]').textContent = voix[i];
    const pourcent = ligne.querySelector('[data-part]');
    if (pourcent) pourcent.textContent = `${Math.round(partSondage(voix[i], partie.montrees) * 100)} %`;
  });
  document.querySelectorAll('[data-joue] [data-seuil]').forEach((n) => { n.textContent = phraseSeuil(partie); });
};

/** Entre deux étapes, seuls les compteurs changent : l'écran ne se redessine pas. */
const avancerCompteurs = () => {
  partie.restant -= 1;
  partie.recues = Math.min(30, partie.recues + Math.ceil(Math.random() * 3));
  if (partie.restant <= 0 || partie.recues >= 30) return aller(partie.etape === 'sondage' ? 'sondageFerme' : 'resultats');
  if (partie.etape === 'sondage' && partie.restant % 3 === 0) avancerBarres();
  document.querySelectorAll('[data-joue] [data-temps]').forEach((n) => { n.textContent = n.closest('.tel') ? `${partie.restant} s` : partie.restant; });
  document.querySelectorAll('[data-joue] [data-jauge]').forEach((n) => n.style.setProperty('--p', partie.restant / QUIZ.duree));
  document.querySelectorAll('[data-joue] [data-recues]').forEach((n) => { n.textContent = partie.recues; });
  document.querySelectorAll('[data-joue] [data-cases] i').forEach((n, i) => n.classList.toggle('la', i < partie.recues));
  return undefined;
};

function aller(etape) {
  clearInterval(minuterie);
  if (etape === 'question' || etape === 'sondage') {
    Object.assign(partie, { restant: QUIZ.duree, recues: 0, montrees: 0, choix: null, envoyee: false });
    minuterie = setInterval(avancerCompteurs, 1000);
  }
  if (etape === 'resultats') partie.recues = 30;
  if (etape === 'sondageFerme') partie.montrees = partie.recues;
  partie.etape = etape;
  dessiner();
}

const ACTIONS = {
  plein: () => document.querySelector('[data-joue] .cadre').requestFullscreen?.(),
  envoyer: () => { if (partie.choix !== null) { partie.envoyee = true; dessinerEtudiant(); } },
  revoir: () => {},
};

if (demande.has('planche')) {
  const nom = demande.get('planche');
  document.title = `QJE-19, ${nom}`;
  page.innerHTML = `<div class="planche">${PLANCHES[nom](demande.get('theme') ?? 'clair')}</div>`;
} else {
  page.innerHTML = `<h1>L’expérience des quiz en direct</h1><p>Maquette de QJE-19, données fictives. Jouez la partie avec les boutons du tableau ou du téléphone du prof : les trois écrans avancent ensemble. « Terminer » montre la fin.</p>
    <div class="reglages"><button type="button" data-theme>Clair ou sombre</button><button type="button" data-lancer="sondage">Lancer un sondage en direct</button></div><div class="joue" data-joue></div>
    ${['clair', 'sombre'].flatMap((t) => Object.entries(PLANCHES).filter(([n]) => n !== 'ecole').map(([, f]) => `<div class="planche">${f(t)}</div>`)).join('')}<div class="planche">${PLANCHES.ecole()}</div>`;
  dessiner();
  page.addEventListener('click', (ev) => {
    if (ev.target.closest('[data-theme]')) { partie.theme = partie.theme === 'clair' ? 'sombre' : 'clair'; return dessiner(); }
    const lancer = ev.target.closest('[data-lancer]');
    if (lancer) return aller(lancer.dataset.lancer);
    if (!ev.target.closest('[data-joue]')) return undefined;
    const choix = ev.target.closest('[data-choix]');
    if (choix) { partie.choix = Number(choix.dataset.choix); return dessinerEtudiant(); }
    const action = ev.target.closest('[data-action]')?.dataset.action;
    if (!action) return undefined;
    return ACTIONS[action] ? ACTIONS[action]() : aller(action);
  });
}
