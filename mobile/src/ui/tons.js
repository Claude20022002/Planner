import { melanger } from '../../../shared/couleurs.js';
import { couleurStatut } from '../theme';

/**
 * Couleurs des composants de l'étude du style, sans React (testées dans styleEtude.test.js) :
 * le texte et le fond d'une pastille d'état, le fond, le texte et le bord d'un bouton.
 */

/**
 * Pastille : couleur du statut sur son fond pâle ; `live` et `next` prennent le vert de l'en-cours.
 * En sombre, le fond est à peine teinté : un liseré de la couleur du statut dessine la pastille.
 */
export const tonPastille = (theme, statut) => {
  const enCours = statut === 'live' || statut === 'next';
  const texte = enCours ? theme.couleurs.enCours : couleurStatut(theme, statut);
  const fond = enCours ? theme.fondsStatuts.confirme : theme.fondsStatuts[statut] ?? theme.fondsStatuts.planifie;
  return { texte, fond, bord: theme.sombre ? melanger(fond, texte, 0.45) : fond };
};

/** Bouton : `principal` (fond d'action), `secondaire` (contour fin) ou `discret` (texte seul) */
export const couleursBouton = (theme, variante) => {
  const { couleurs } = theme;
  if (variante === 'principal') return { fond: couleurs.accent, texte: couleurs.surAccent, bord: couleurs.accent };
  if (variante === 'secondaire') return { fond: 'transparent', texte: couleurs.lettre, bord: couleurs.bord };
  return { fond: 'transparent', texte: couleurs.accent, bord: 'transparent' };
};
