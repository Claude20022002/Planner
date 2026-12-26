/**
 * Gestes du tableau du jour (EDT-09 P1, pas 4 ; avenant 1, § 4.5.1 ; plan § 4.5). Focus itinérant sur les cases ; Espace
 * ou Entrée sur une case qui porte une séance la saisit (Espace de nouveau, sur la même case, passe à la séance
 * suivante de la case) ; les flèches vont de case en case, et chaque case dit son verdict ; Entrée dépose ; Échap
 * renonce, sinon ferme le panneau, sinon sort du plein écran. Souris : glisser la carte, ou clic sur la carte puis clic
 * sur la case ; au toucher, toucher puis toucher (le glisser au doigt garde le défilement). La décision du dépôt est
 * celle de la grille de la semaine (`decisionDuDepot`) ; la pose part à la piste S par `onDeposer`. Le focus revient à
 * la carte déplacée quand le modèle la montre à sa nouvelle place, ou à la carte d'origine après un refus. `verdicts` est
 * une référence (les verdicts dépendent de la séance saisie ici) : lue au moment de la dépose.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { decisionDuDepot } from '../glisser.js';
import {
  TOUCHES_DE_JOUR, TOUCHES_DE_NAVIGATION, caseDeLaSeance, cleALaPosition, jourVoisin, positionDe, voisinTableau,
} from './navigationTableau.js';
import usePointeurTableau from './usePointeurTableau.js';
import { poseVers } from './verdictsTableau.js';

export const saisissables = (laCase) => (laCase?.seances ?? []).filter((s) => !s.horsPortee);
const echapper = (cle) => (globalThis.CSS?.escape ? globalThis.CSS.escape(cle) : cle.replace(/["\\]/g, '\\$&'));

export default function useGestesTableau({
  racine, modele, jeu, verdicts, rtl = false, peutEcrire = false, peutForcer = false, onDeposer, onChangerJour,
  panneauOuvert = false, onFermerPanneau, pleinEcran = false, onPleinEcran, onNote, onSignet, onMenu,
}) {
  const [active, setActive] = useState(null);
  const [saisie, setSaisie] = useState(null);
  const [premiere, setPremiere] = useState(null);
  const [pointeur, setPointeur] = useState(null);
  const [refus, setRefus] = useState(null);
  const suivre = useRef(null);
  const geste = useRef(null);

  const cleActive = modele && modele.cases.has(active) ? active : (modele ? cleALaPosition(modele, { i: 0, j: 0 }) : null);

  const aller = useCallback((cle) => {
    if (!cle) return;
    setActive(cle);
    if (saisie) setPremiere(cle);
    racine.current?.querySelector(`[data-case="${echapper(cle)}"]`)?.focus();
  }, [racine, saisie]);

  // Saisir une séance est le geste suivant : il ferme le panneau de la dépose d'avant (plan § 4.6)
  const saisir = useCallback((seance, origine, rang = 0) => {
    setSaisie({ seance, origine, rang });
    setPremiere(origine);
    setRefus(null);
    if (panneauOuvert) onFermerPanneau?.();
  }, [panneauOuvert, onFermerPanneau]);

  const finir = useCallback(() => { setSaisie(null); setPremiere(null); setPointeur(null); geste.current = null; }, []);

  const renoncer = useCallback(() => {
    const origine = saisie?.origine;
    finir();
    if (origine) aller(origine);
  }, [saisie, aller, finir]);

  const deposer = useCallback((cle) => {
    if (!saisie || !cle) return 'ignorer';
    const verdict = verdicts.current?.verdictMaintenant(cle) ?? null;
    const { action } = decisionDuDepot({ verdict: verdict?.verdict, violations: verdict?.violations, peutForcer });
    if (action === 'ignorer') return action;
    if (action === 'refuser') {
      setRefus({ cle, verdict });
      renoncer();
      return action;
    }
    onDeposer?.({
      seance: saisie.seance, pose: poseVers(jeu, modele, saisie.seance, cle), verdict: verdict.verdict,
      violations: verdict.violations, decision: action === 'forcer' ? 'forcer' : 'poser',
    });
    suivre.current = saisie.seance.id_affectation;
    finir();
    return action;
  }, [saisie, verdicts, peutForcer, onDeposer, jeu, modele, renoncer, finir]);

  // Après la dépose, le focus suit la carte à sa nouvelle place dès que le modèle la montre
  useEffect(() => {
    if (!modele || suivre.current == null) return;
    const ici = caseDeLaSeance(modele, suivre.current);
    if (ici && ici !== saisie?.origine) {
      suivre.current = null;
      aller(ici);
    }
  }, [modele]); // eslint-disable-line react-hooks/exhaustive-deps

  const saisirIci = () => {
    const seances = saisissables(modele.cases.get(cleActive));
    if (!peutEcrire || !seances.length) return false;
    const rang = saisie?.origine === cleActive ? (saisie.rang + 1) % seances.length : 0;
    saisir(seances[rang], cleActive, rang);
    return true;
  };

  const surTouche = (e) => {
    if (!modele || e.target.closest?.('input, textarea, select, button, a')) return;
    const sans = !e.ctrlKey && !e.metaKey && !e.altKey;
    if (TOUCHES_DE_NAVIGATION.includes(e.key)) {
      const taille = { lignes: modele.lignes.length, colonnes: modele.colonnes.length };
      const voisin = voisinTableau(taille, positionDe(modele, cleActive) ?? { i: 0, j: 0 }, e.key, { rtl, ctrl: e.ctrlKey || e.metaKey });
      if (!voisin) return;
      e.preventDefault();
      aller(cleALaPosition(modele, voisin));
    } else if (TOUCHES_DE_JOUR.includes(e.key) && onChangerJour) {
      const jour = jourVoisin(jeu, modele.date, e.key === 'PageDown' ? 1 : -1);
      if (!jour) return;
      e.preventDefault();
      onChangerJour(jour);
    } else if (e.key === 'Escape') {
      const quoi = saisie ? renoncer : (panneauOuvert && onFermerPanneau) || (pleinEcran && onPleinEcran && (() => onPleinEcran(false)));
      if (!quoi) return;
      e.preventDefault();
      quoi();
    } else if (e.key === 'Enter' && saisie && saisie.origine !== cleActive) {
      e.preventDefault();
      deposer(cleActive);
    } else if ((e.key === ' ' || e.key === 'Enter') && sans) {
      // Pendant une saisie, Espace ailleurs que sur la case d'origine ne fait rien (seule Entrée dépose)
      if (saisie && saisie.origine !== cleActive) e.preventDefault();
      else if (saisirIci()) e.preventDefault();
    } else if (e.key === 'F10' && e.shiftKey && onMenu) {
      const seance = saisissables(modele.cases.get(cleActive))[0];
      if (!seance) return;
      e.preventDefault();
      onMenu(seance, e.target);
    } else if (sans && !e.shiftKey && (e.key === 'n' || e.key === 'b')) {
      const rappel = e.key === 'n' ? onNote : onSignet;
      const seance = saisissables(modele.cases.get(cleActive))[0];
      if (!rappel || !seance) return;
      e.preventDefault();
      rappel(seance);
    }
  };

  // Le focus d'une case (clic, Tab, lecteur d'écran) la rend active
  const surFocus = (e) => {
    const cle = e.target.closest?.('[data-case]')?.getAttribute('data-case');
    if (cle && cle !== active) {
      setActive(cle);
      if (saisie) setPremiere(cle);
    }
  };

  const surPointeurBas = usePointeurTableau({
    racine, modele, peutEcrire, geste, saisissables, saisir, deposer, renoncer, setPointeur, setPremiere,
  });

  // Clic sur une carte, puis clic sur une case ; un clic sur la carte saisie renonce
  const surClic = (e) => {
    if (!peutEcrire || !modele) return;
    const carte = e.target.closest?.('.tdj-carte[data-seance]');
    const cle = e.target.closest?.('[data-case]')?.getAttribute('data-case');
    if (!cle) return;
    if (saisie) {
      if (carte && carte.getAttribute('data-seance') === String(saisie.seance.id_affectation)) renoncer();
      else deposer(cle);
      return;
    }
    const seance = saisissables(modele.cases.get(cle)).find((s) => String(s.id_affectation) === carte?.getAttribute('data-seance'));
    if (seance) saisir(seance, cle);
  };

  return { cleActive, saisie, premiere, pointeur, refus, aller, surTouche, surFocus, surPointeurBas, surClic, renoncer };
}
