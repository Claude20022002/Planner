// Rôle : titres des tuiles d'applications sur une seule ligne (essai MOB-01, correctif 5).
import { TAILLES_TEXTE } from '../../echelle';
import { largeurLibelle } from './barre';
import { en, fr } from './textes';

/** Sous text-sm (14 px) : le jeton texte-mini. */
export const TAILLE_TITRE_TUILE = TAILLES_TEXTE.xs.px;
/** Plancher de l'ajustement. En dessous, le titre ne resterait plus lisible. */
export const ECHELLE_MIN_TITRE = 0.8;
/**
 * Plafond du réglage de texte du système. Au-delà, même ce plancher ne ferait plus
 * tenir « Bibliothèque » dans une colonne de 320 dp.
 */
export const PLAFOND_TITRE = 1.3;

// Les mêmes pas que les classes de la feuille : px-3 du groupe, p-1 de la colonne, px-1 de la tuile.
const MARGE_GROUPE = 12;
const MARGE_COLONNE = 4;
const MARGE_TUILE = 4;

/** Largeur utile du titre, trois colonnes sur un écran de cette largeur. */
export const largeurTitreTuile = (largeurEcran) => (
  (largeurEcran - 2 * MARGE_GROUPE) / 3 - 2 * MARGE_COLONNE - 2 * MARGE_TUILE
);

/**
 * Noms courts en français et en anglais. L'application n'a pas de catalogue arabe
 * (i18n : fr et en seulement) : rien d'autre à mesurer.
 */
export const titresApplications = () => [...Object.values(fr.applications.noms), ...Object.values(en.applications.noms)];

/** Le titre tient-il sur une ligne à cette échelle (1 = la taille de base) ? */
export const titreTient = (libelle, largeur, echelle = 1) => (
  largeurLibelle(libelle, TAILLE_TITRE_TUILE * echelle) <= largeur
);
