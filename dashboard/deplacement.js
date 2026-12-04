/**
 * Maquette CU-03 : glisser une séance sur un calendrier hebdomadaire fictif.
 */
import {
  SEANCES_INITIALES,
  clonerSeances,
  evaluerCase,
} from './js/deplacement/donnees.js';
import { proposerReparations } from './js/deplacement/reparations.js';
import { lierForcage, prochainFocus } from './js/deplacement/forcage.js';
import { basculerEpingle, compterEpingles, libelleEpingles } from './js/deplacement/epingles.js';
import { estAnnulationClavier, phrasePublication, appliquerAvecHistorique } from './js/deplacement/brouillon.js';
import { estConsultationSeule, phraseAide, phraseAuRepos } from './js/deplacement/consultation.js';
import { depotAutorise, forcageOffert } from './js/deplacement/geste.js';
import { lierChrome } from './js/deplacement/chrome.js';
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
let forcage;

function consultation() {
  return estConsultationSeule(window.innerWidth);
}

function seanceSel() {
  return etat.seances.find((s) => s.id === etat.selectionId) || null;
}

function pousserHistorique() {
  etat.historique.push(clonerSeances(etat.seances));
}

function afficherRegle(texte) {
  elRegle().textContent = texte || phraseAuRepos(consultation());
}

function focusSeance(id) {
  if (!id) return;
  requestAnimationFrame(() => {
    elGrille().querySelector(`.seance[data-id="${id}"] .seance-choix`)?.focus();
  });
}

function cbs() {
  return {
    onEpingler: (id) => {
      if (consultation()) return;
      pousserHistorique();
      if (!basculerEpingle(etat.seances, id)) return;
      etat.selectionId = id;
      rafraichir();
    },
    onSelect: (id) => {
      etat.selectionId = id;
      const s = etat.seances.find((x) => x.id === id);
      document.getElementById('btn-deplacer').disabled = consultation() || !s || s.epinglee;
      rafraichir();
    },
    onDragStart: (id) => {
      const s = etat.seances.find((x) => x.id === id);
      if (!depotAutorise(window.innerWidth, s)) return;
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
    onCase: (jour, creneau) => {
      if (etat.enGlisse) return;
      if (!depotAutorise(window.innerWidth, seanceSel())) return;
      deposer(jour, creneau);
    },
  };
}

function rafraichir() {
  const idFocus = etat.selectionId;
  rendreGrille(elGrille(), {
    seances: etat.seances,
    selectionId: etat.selectionId,
  }, cbs());

  const sel = seanceSel();
  document.getElementById('btn-deplacer').disabled = consultation() || !sel || sel.epinglee;
  document.getElementById('btn-annuler').disabled = consultation() || etat.historique.length === 0;
  document.getElementById('btn-publier').disabled = consultation();
  document.body.dataset.consultation = consultation() ? 'telephone' : 'modification';
  const seule = consultation();
  document.getElementById('note-consultation').hidden = !seule;
  document.getElementById('aide-modification').hidden = seule;
  document.getElementById('aide-consultation').hidden = !seule;
  document.getElementById('aide-modification').textContent = phraseAide(false);
  document.getElementById('aide-consultation').textContent = phraseAide(true);
  document.getElementById('compteur-epingles').textContent =
    libelleEpingles(compterEpingles(etat.seances));

  if (etat.panneau) {
    rendrePropositions(elProp(), {
      visible: true,
      regle: etat.panneau.regle,
      propositions: etat.panneau.propositions,
      peutForcer: etat.panneau.peutForcer,
      onForcer: etat.panneau.onForcer,
      onChercher: () => {
        afficherRegle('Chercher plus loin · délai fictif de 1 s dépassé. Aucun appel au noyau.');
      },
      onAppliquer: appliquerProposition,
      onFermer: () => {
        etat.panneau = null;
        rafraichir();
      },
    });
  } else {
    rendrePropositions(elProp(), { visible: false });
  }

  if (sel && !sel.epinglee && !consultation() && !etat.enGlisse) {
    peindreCases(elGrille(), sel, etat.seances, evaluerCase, 'apercu');
  }
  focusSeance(idFocus);
}

function deposer(jour, creneau) {
  const id = etat.enGlisse || etat.selectionId;
  const s = etat.seances.find((x) => x.id === id);
  if (!depotAutorise(window.innerWidth, s)) return;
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
    peutForcer: forcageOffert(evaluation),
    onForcer: () => forcage.ouvrir(s, jour, creneau, evaluation),
  };
  rafraichir();
}

function appliquerProposition(p) {
  if (!p.applicable || !p.mouvements?.length) return;
  const suivi = appliquerAvecHistorique(etat.seances, etat.historique, p.mouvements);
  etat.seances = suivi.seances;
  etat.historique = suivi.historique;
  etat.panneau = null;
  afficherRegle(`Proposition appliquée · ${p.titre} (${p.gain}, ${p.cout}).`);
  rafraichir();
}

function publier() {
  if (consultation()) return;
  afficherRegle(phrasePublication());
}

function annuler() {
  if (consultation() || !etat.historique.length) return;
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
  const cible = prochainFocus(focusablesDialogue(), document.activeElement, e.shiftKey);
  if (!cible) return;
  e.preventDefault();
  cible.focus();
}

function ouvrirDeplacerVers() {
  if (consultation()) return;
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

function init() {
  lierChrome();
  forcage = lierForcage(etat, {
    onForce: ({ id, jour, creneau }) => {
      if (consultation()) return;
      const s = etat.seances.find((x) => x.id === id);
      if (!s || s.epinglee) return;
      pousserHistorique();
      s.jour = jour;
      s.creneau = creneau;
      etat.panneau = null;
      afficherRegle('Règle stricte forcée (maquette). Le motif n’est pas journalisé.');
      rafraichir();
    },
  });
  document.getElementById('btn-annuler').addEventListener('click', annuler);
  document.getElementById('btn-publier').addEventListener('click', publier);
  document.addEventListener('keydown', (e) => {
    if (!estAnnulationClavier(e)) return;
    const tag = document.activeElement?.tagName;
    if (tag === 'TEXTAREA' || tag === 'INPUT') return;
    e.preventDefault();
    annuler();
  });
  document.getElementById('btn-deplacer').addEventListener('click', ouvrirDeplacerVers);
  document.getElementById('btn-fermer-dialogue').addEventListener('click', fermerDialogue);
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (etat.forcage) forcage.fermer();
    else if (etat.dialogueOuvert) fermerDialogue();
    else if (etat.enGlisse) {
      etat.enGlisse = null;
      effacerPeinture(elGrille());
      rafraichir();
    }
  });
  window.addEventListener('resize', () => rafraichir());
  afficherRegle('');
  rafraichir();
}

init();
