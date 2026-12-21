/**
 * Nature et couleur de la frise. Les catégories (vacances, férié, examen…)
 * prennent la palette des lignes, par une seule table partagée avec les tuiles
 * de date. Le semestre reste le bleu nuit. Aucune valeur hex ici.
 */
import { contraste, melanger } from '../../../shared/couleurs.js';
import { couleurs as charte } from '../../../shared/charte/index.js';
import { tokens } from '../../../shared/tokens.js';

export const NATURES = ['semestre', 'vacances', 'ferie', 'examen', 'autre'];

/** semestre, vacances, ferie, examen, autre, ou aujourdhui pour le repère. */
export const natureDe = (element) => {
  if (!element || element.genre === 'repere') return 'aujourdhui';
  if (element.genre === 'semestre') return 'semestre';
  if (element.type === 'vacances') return 'vacances';
  if (element.type === 'ferie') return 'ferie';
  if (element.type === 'examen') return 'examen';
  return 'autre';
};

/**
 * Une seule table « type vers couleur », dans la palette des lignes.
 * Rouge, orange et vert restent aux états des séances : ils n'y figurent pas.
 */
export const COULEUR_TYPE = { examen: 4, evenement: 3, ferie: 2, vacances: 1, stage: 0, ramadan: 5, autre: 5 };

/** Couleur de ligne d'un type (tuiles de date et frise). */
export const couleurDeType = (type) => tokens.lines[COULEUR_TYPE[type] ?? COULEUR_TYPE.autre];

const SEUIL_TUILE = 4.5;

/**
 * Fond et texte d'une tuile pleine. Le blanc ne tient pas sur les vacances ;
 * sur le férié, ni le blanc ni le texte sombre : la tuile s'éclaircit de 15 %.
 */
export const tuileLisible = (couleur) => {
  if (contraste(couleur, charte.blanc) >= SEUIL_TUILE) return { fond: couleur, texte: charte.blanc };
  if (contraste(couleur, charte.ecran) >= SEUIL_TUILE) return { fond: couleur, texte: charte.ecran };
  return { fond: melanger(couleur, charte.blanc, 0.15), texte: charte.ecran };
};

/**
 * Couleur de la nature dans le thème courant.
 * Le semestre reste le bleu nuit, en clair comme en sombre.
 * Les catégories lisent la table des lignes.
 */
export const couleurNature = (nature, theme) => {
  if (nature === 'semestre') return charte['bleu-nuit'];
  if (COULEUR_TYPE[nature] !== undefined) return couleurDeType(nature);
  return theme?.couleurs?.accent;
};
