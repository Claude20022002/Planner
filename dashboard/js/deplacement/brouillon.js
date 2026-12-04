/**
 * Brouillon et publication de maquette (Q16). Rien n’est envoyé.
 */

export function estAnnulationClavier(e) {
  return (e.ctrlKey || e.metaKey) && !e.shiftKey && (e.key === 'z' || e.key === 'Z');
}

export function phrasePublication() {
  return 'Publication fictive : les enseignants et les élèves verraient cette version. Rien n’est envoyé.';
}
