// Rôle : texte des champs d'une ligne : la taille de la charte sans son interligne, qui pousse le texte vers le bas du champ sur iPhone (essai du 27 déc.).
import { TAILLES_TEXTE } from '../../echelle';

const uneLigne = (classe) => ({ fontSize: TAILLES_TEXTE[classe].px, textAlignVertical: 'center' });

/** À la place de `text-base`, dans un TextInput d'une ligne */
export const SAISIE = uneLigne('base');
/** À la place de `text-lg` */
export const SAISIE_GRANDE = uneLigne('lg');
