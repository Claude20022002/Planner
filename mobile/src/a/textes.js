import i18n from '../i18n';
import { en } from './textesEn';
import { fr } from './textesFr';

/**
 * Textes propres à la version A (plan mob-version-a.md, question 16), dans l'espace « a » de la
 * traduction : t('a.moment.enCours'). Ajoutés à l'import de ce fichier, sans toucher à i18n.js ;
 * français et anglais comme le reste de l'application, l'arabe suivra quand le socle l'ajoutera.
 * Les textes communs (statuts, board, app) restent ceux de i18n.js. Un fichier par langue
 * (textesFr.js, textesEn.js), pour rester sous 300 lignes.
 */

export { en, fr };

i18n.addResourceBundle('fr', 'translation', { a: fr }, true, true);
i18n.addResourceBundle('en', 'translation', { a: en }, true, true);
