/**
 * Maquette CU-03 : glisser une séance sur un calendrier hebdomadaire fictif.
 */
import {
  SEANCES_INITIALES,
  clonerSeances,
  evaluerCase,
  motifAcceptable,
} from './js/deplacement/donnees.js';
import { proposerReparations } from './js/deplacement/reparations.js';
import {
  rendreGrille,
  rendreListeCibles,
  peindreCases,
  effacerPeinture,
} from './js/deplacement/grille.js';
import { rendrePropositions } from './js/deplacement/propositions.js';

const etat = {
  seances: clonerSeances(SEANCES_INITIALES),
  historique: [],
  selectionId: null,
  enGlisse: null,
  panneau: null,
  dialogueOuvert: false,
  forcage: null,
};

const elGrille = () => document.getElementById('grille');
const elRegle = () => document.getElementById('phrase-regle');
const elProp = () => document.getElementById('panneau-propositions');
const elDial = () => document.getElementById('dialogue-deplacer');
const elCibles = () => document.getElementById('liste-cibles');
const elForcer = () => document.getElementById('dialogue-forcer');

function seanceSel() {
  return etat.seances.find((s) => s.id === etat.selectionId) || null;
}

function pousserHistorique() {
  etat.historique.push(clonerSeances(etat.seances));
}

function afficherRegle(texte) {
  elRegle().textContent = texte
    || 'Survolez une case pendant le glissement pour lire la règle.';
}

function focusSeance(id) {
  if (!id) return;
  requestAnimationFrame(() => {
    elGrille().querySelector(`.seance[data-id="${id}"]`)?.focus();
  });
}

function cbs() {
  return {
    onSelect: (id) => {
      etat.selectionId = id;
      const s = etat.seances.find((x) => x.id === id);
      document.getElementById('btn-deplacer').disabled = !s || s.epinglee;
      rafraichir();
    },
    onDragStart: (id) => {
      const s = etat.seances.find((x) => x.id === id);
      if (!s || s.epinglee) return;
      etat.selectionId = id;
      etat.enGlisse = id;
      document.getElementById('btn-deplacer').disabled = false;
      afficherRegle('Glissement en cours (données fictives)…');
      peindreCases(elGrille(), s, etat.seances, evaluerCase);
    },
    onDragEnd: () => {
      if (!etat.enGlisse) return;
      etat.enGlisse = null;
      effacerPeinture(elGrille());
      rafraichir();
    },
    onSurvol: (_jour, _creneau, regle) => {
      afficherRegle(regle);
    },
    onDrop: (jour, creneau) => deposer(jour, creneau),
  };
}

function rafraichir() {
  const idFocus = etat.selectionId;
  rendreGrille(elGrille(), {
    seances: etat.seances,
    selectionId: etat.selectionId,
  }, cbs());

  document.getElementById('btn-annuler').disabled = etat.historique.length === 0;

  if (etat.panneau) {
    rendrePropositions(elProp(), {
      visible: true,
      regle: etat.panneau.regle,
      propositions: etat.panneau.propositions,
      peutForcer: etat.panneau.peutForcer,
      onForcer: etat.panneau.onForcer,
      onAppliquer: appliquerProposition,
      onFermer: () => {
        etat.panneau = null;
        rafraichir();
      },
    });
  } else {
    rendrePropositions(elProp(), { visible: false });
  }

  focusSeance(idFocus);
}

function deposer(jour, creneau) {
  const id = etat.enGlisse || etat.selectionId;
  const s = etat.seances.find((x) => x.id === id);
  if (!s || s.epinglee) return;
  const evaluation = evaluerCase(s, jour, creneau, etat.seances);
  etat.enGlisse = null;
  effacerPeinture(elGrille());
  afficherRegle(evaluation.regle);

  if (evaluation.niveau === 'bon') {
    pousserHistorique();
    s.jour = jour;
    s.creneau = creneau;
    etat.panneau = null;
    rafraichir();
    return;
  }

  etat.panneau = {
    regle: evaluation.regle,
    propositions: proposerReparations(s, jour, creneau, evaluation, etat.seances),
    peutForcer: evaluation.famille === 'reglable',
    onForcer: () => ouvrirForcage(s, jour, creneau, evaluation),
  };
  rafraichir();
}

function ouvrirForcage(seance, jour, creneau, evaluation) {
  etat.forcage = { id: seance.id, jour, creneau };
  const dial = elForcer();
  dial.hidden = false;
  document.getElementById('phrase-forcer').textContent = evaluation.regle;
  const motif = document.getElementById('motif-forcer');
  motif.value = '';
  document.getElementById('btn-confirmer-forcer').disabled = true;
  motif.focus();
}

function fermerForcage() {
  etat.forcage = null;
  elForcer().hidden = true;
  document.getElementById('motif-forcer').value = '';
}

function confirmerForcage() {
  const motif = document.getElementById('motif-forcer').value;
  if (!motifAcceptable(motif) || !etat.forcage) return;
  const { id, jour, creneau } = etat.forcage;
  const s = etat.seances.find((x) => x.id === id);
  fermerForcage();
  if (!s || s.epinglee) return;
  pousserHistorique();
  s.jour = jour;
  s.creneau = creneau;
  etat.panneau = null;
  afficherRegle('Règle stricte forcée (maquette). Le motif n’est pas journalisé.');
  rafraichir();
}

function appliquerProposition(p) {
  if (!p.applicable || !p.mouvements?.length) return;
  pousserHistorique();
  for (const m of p.mouvements) {
    const s = etat.seances.find((x) => x.id === m.id);
    if (s && !s.epinglee) {
      s.jour = m.jour;
      s.creneau = m.creneau;
    }
  }
  etat.panneau = null;
  afficherRegle(`Proposition appliquée · ${p.titre} (${p.gain}, ${p.cout}).`);
  rafraichir();
}

function annuler() {
  if (!etat.historique.length) return;
  etat.seances = etat.historique.pop();
  etat.panneau = null;
  etat.enGlisse = null;
  afficherRegle('Dernier déplacement annulé.');
  rafraichir();
}

function focusablesDialogue() {
  return [...elDial().querySelectorAll('button:not([disabled])')];
}

function piegerTab(e) {
  if (!etat.dialogueOuvert || e.key !== 'Tab') return;
  const liste = focusablesDialogue();
  if (!liste.length) return;
  const premier = liste[0];
  const dernier = liste[liste.length - 1];
  if (e.shiftKey && document.activeElement === premier) {
    e.preventDefault();
    dernier.focus();
  } else if (!e.shiftKey && document.activeElement === dernier) {
    e.preventDefault();
    premier.focus();
  }
}

function ouvrirDeplacerVers() {
  const s = seanceSel();
  if (!s || s.epinglee) return;
  etat.dialogueOuvert = true;
  const dial = elDial();
  dial.hidden = false;
  dial.querySelector('.dialogue-titre').textContent =
    `Déplacer « ${s.titre} » vers…`;
  rendreListeCibles(elCibles(), s, etat.seances, evaluerCase, (jour, creneau) => {
    fermerDialogue();
    etat.selectionId = s.id;
    deposer(jour, creneau);
  });
  document.addEventListener('keydown', piegerTab);
  elCibles().querySelector('button')?.focus();
}

function fermerDialogue() {
  etat.dialogueOuvert = false;
  elDial().hidden = true;
  elCibles().replaceChildren();
  document.removeEventListener('keydown', piegerTab);
  focusSeance(etat.selectionId);
}

function themeActuel() {
  const attr = document.documentElement.getAttribute('data-theme');
  if (attr === 'sombre' || attr === 'clair') return attr;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'sombre' : 'clair';
}

function syncBoutonTheme() {
  const sombre = themeActuel() === 'sombre';
  const btn = document.getElementById('btn-theme');
  btn.textContent = sombre ? 'Clair' : 'Sombre';
  btn.setAttribute('aria-pressed', sombre ? 'true' : 'false');
}

function basculerTheme() {
  const sombre = themeActuel() === 'sombre';
  document.documentElement.setAttribute('data-theme', sombre ? 'clair' : 'sombre');
  syncBoutonTheme();
}

function afficherPoids() {
  const el = document.getElementById('poids-page');
  const ko = Number(el.dataset.poidsKo || '0');
  el.textContent = ko
    ? `Poids affiché (EP-19) · ${ko} Ko transférés estimés — fichiers de la maquette (mesure locale).`
    : 'Poids affiché (EP-19) · lancez outils/mesurer-poids-deplacement.mjs';
}

function init() {
  document.getElementById('btn-theme').addEventListener('click', basculerTheme);
  document.getElementById('btn-annuler').addEventListener('click', annuler);
  document.getElementById('btn-deplacer').addEventListener('click', ouvrirDeplacerVers);
  document.getElementById('btn-fermer-dialogue').addEventListener('click', fermerDialogue);
  document.getElementById('btn-annuler-forcer').addEventListener('click', fermerForcage);
  document.getElementById('btn-confirmer-forcer').addEventListener('click', confirmerForcage);
  document.getElementById('motif-forcer').addEventListener('input', (e) => {
    document.getElementById('btn-confirmer-forcer').disabled = !motifAcceptable(e.target.value);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (etat.forcage) fermerForcage();
    else if (etat.dialogueOuvert) fermerDialogue();
    else if (etat.enGlisse) {
      etat.enGlisse = null;
      effacerPeinture(elGrille());
      rafraichir();
    }
  });
  syncBoutonTheme();
  afficherPoids();
  afficherRegle('');
  rafraichir();
}

init();
