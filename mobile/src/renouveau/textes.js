// Rôle : textes du renouveau : l'espace de noms « renouveau », en français, en anglais et en arabe, ajouté à
// l'instance de traduction sans modifier mobile/src/i18n.js. Les mots des états de séance viennent de l'espace
// partagé (status.*) : ils ne sont pas recopiés ici. Un fichier par langue, pour rester sous 300 lignes.
import i18n from '../i18n';
import { fr } from './textesFr';
import { en } from './textesEn';
import { ar } from './textesAr';

export const ESPACE = 'renouveau';

export const TEXTES = Object.freeze({ fr, en, ar });

/**
 * Ajoute l'espace « renouveau » à l'instance de traduction. Appelé au chargement du module : un écran qui
 * traduit une clé doit toujours la trouver, quelle que soit la route par laquelle il est ouvert.
 */
export const chargerTextes = () => {
  Object.entries(TEXTES).forEach(([langue, valeurs]) => {
    i18n.addResourceBundle(langue, ESPACE, valeurs, true, true);
  });
};

chargerTextes();
