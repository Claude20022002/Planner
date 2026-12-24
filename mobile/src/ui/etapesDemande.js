// Rôle : pastilles et phrase d’étape d’une demande (A5), tirées du parcours commun.
import { PARCOURS_DEMANDE, textesDemandes } from '../documents/demandes';

/** Trois pastilles du parcours, ou aucune hors de ce parcours. */
export const pastillesDe = (etat) => {
  const rang = PARCOURS_DEMANDE.indexOf(etat);
  if (rang < 0) return [];
  return PARCOURS_DEMANDE.map((etape, i) => ({ etat: etape, atteinte: i <= rang, enCours: i === rang }));
};

/** Phrase du lecteur d’écran : « Étape 2 sur 3 : En cours », sinon le libellé de l’état. */
export const etapeDite = (langue, etat) => {
  const tx = textesDemandes(langue);
  const rang = PARCOURS_DEMANDE.indexOf(etat);
  if (rang < 0) return tx.etats[etat] || '';
  return tx.etapeSur(rang + 1, PARCOURS_DEMANDE.length, tx.etats[etat]);
};
