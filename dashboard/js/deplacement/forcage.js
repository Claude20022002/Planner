/**
 * Dialogue de forçage d’une règle stricte réglable (maquette).
 * Le motif n’est ni stocké ni journalisé. Tab reste dans le dialogue.
 */
import { motifAcceptable } from './donnees.js';

/**
 * Prochain focus quand Tab est piégé. Null : le navigateur avance dans la liste.
 * Hors de la liste, ou aux extrémités, le focus boucle.
 */
export function prochainFocus(liste, actif, shift) {
  if (!liste.length) return null;
  const i = liste.indexOf(actif);
  if (i < 0) return shift ? liste[liste.length - 1] : liste[0];
  if (shift && i === 0) return liste[liste.length - 1];
  if (!shift && i === liste.length - 1) return liste[0];
  return null;
}

export function lierForcage(etat, { onForce }) {
  const dial = () => document.getElementById('dialogue-forcer');
  const motif = () => document.getElementById('motif-forcer');
  const btn = () => document.getElementById('btn-confirmer-forcer');
  let origine = null;

  function focusables() {
    return [...dial().querySelectorAll('button, textarea, input, a[href], select')].filter(
      (el) => !el.disabled,
    );
  }

  function pieger(e) {
    if (dial().hidden || e.key !== 'Tab') return;
    const cible = prochainFocus(focusables(), document.activeElement, e.shiftKey);
    if (!cible) return;
    e.preventDefault();
    cible.focus();
  }

  function fermer() {
    etat.forcage = null;
    dial().hidden = true;
    motif().value = '';
    document.removeEventListener('keydown', pieger);
    const cible = origine;
    origine = null;
    if (cible && cible.isConnected && typeof cible.focus === 'function') cible.focus();
  }

  function ouvrir(seance, jour, creneau, evaluation) {
    const actif = document.activeElement;
    origine = actif && typeof actif.focus === 'function' ? actif : null;
    etat.forcage = { id: seance.id, jour, creneau };
    dial().hidden = false;
    document.getElementById('phrase-forcer').textContent = evaluation.regle;
    motif().value = '';
    btn().disabled = true;
    document.removeEventListener('keydown', pieger);
    document.addEventListener('keydown', pieger);
    motif().focus();
  }

  function confirmer() {
    if (!motifAcceptable(motif().value) || !etat.forcage) return;
    const demande = { ...etat.forcage };
    fermer();
    onForce(demande);
  }

  document.getElementById('btn-annuler-forcer').addEventListener('click', fermer);
  btn().addEventListener('click', confirmer);
  motif().addEventListener('input', (e) => {
    btn().disabled = !motifAcceptable(e.target.value);
  });

  return { ouvrir, fermer };
}
