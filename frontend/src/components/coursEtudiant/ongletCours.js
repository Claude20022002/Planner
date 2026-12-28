/**
 * Ce que l'adresse d'un cours demande (COU-16, lot 3) : `{ onglet, questions }`. Les liens déjà envoyés s'ouvrent au
 * bon endroit : `supports` mène à « Travaux et devoirs », `flux` et `aPropos` au Flux, `questions` au Flux avec le
 * panneau des questions de la classe (COU-04) ouvert.
 */
const TRAVAUX = ['travaux', 'supports'];
const QUESTIONS = ['questions', 'signalements'];

export const lireOnglet = (parametres) => {
  const demande = parametres.get('onglet');
  return { onglet: TRAVAUX.includes(demande) ? 'travaux' : 'flux', questions: QUESTIONS.includes(demande) };
};

/** Les paramètres de l'adresse pour un onglet : le Flux n'en a pas. */
export const parametresDe = (onglet) => (onglet === 'travaux' ? { onglet } : {});
