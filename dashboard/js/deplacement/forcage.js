/**
 * Dialogue de forçage d’une règle stricte réglable (maquette).
 * Le motif n’est ni stocké ni journalisé.
 */
import { motifAcceptable } from './donnees.js';

export function lierForcage(etat, { onForce }) {
  const dial = () => document.getElementById('dialogue-forcer');
  const motif = () => document.getElementById('motif-forcer');
  const btn = () => document.getElementById('btn-confirmer-forcer');

  function fermer() {
    etat.forcage = null;
    dial().hidden = true;
    motif().value = '';
  }

  function ouvrir(seance, jour, creneau, evaluation) {
    etat.forcage = { id: seance.id, jour, creneau };
    dial().hidden = false;
    document.getElementById('phrase-forcer').textContent = evaluation.regle;
    motif().value = '';
    btn().disabled = true;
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
