/**
 * Brouillon et publication de maquette (Q16). Rien n’est envoyé.
 * Appliquer une proposition empile l’état d’avant, pour pouvoir annuler.
 */
import { clonerSeances } from './donnees.js';

export function estAnnulationClavier(e) {
  return (e.ctrlKey || e.metaKey) && !e.shiftKey && (e.key === 'z' || e.key === 'Z');
}

export function phrasePublication() {
  return 'Publication fictive : les enseignants et les élèves verraient cette version. Rien n’est envoyé.';
}

/** Copie l’état, applique les mouvements (une épinglée reste), empile l’annulation. */
export function appliquerAvecHistorique(seances, historique, mouvements) {
  const avant = clonerSeances(seances);
  const apres = clonerSeances(seances);
  for (const m of mouvements) {
    const s = apres.find((x) => x.id === m.id);
    if (!s || s.epinglee) continue;
    s.jour = m.jour;
    s.creneau = m.creneau;
  }
  return { seances: apres, historique: historique.concat([avant]) };
}
