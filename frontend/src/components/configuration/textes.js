/**
 * Enregistre les textes de la page « Configuration » à l'import de la page, chargée à la demande :
 * ils restent hors du premier chargement de l'application (EP-19, réponse 4 du plan d'ADM-02b).
 */
import i18n from '../../i18n';
import fr from '../../i18n/ressources/configuration.fr.js';
import en from '../../i18n/ressources/configuration.en.js';
import reglesFr from '../../i18n/ressources/configuration.regles.fr.js';
import reglesEn from '../../i18n/ressources/configuration.regles.en.js';

// L'onglet « Règles de génération » (ADM-02c) a ses textes à part, sous configuration.regles
i18n.addResourceBundle('fr', 'translation', { configuration: { ...fr, regles: reglesFr } }, true, true);
i18n.addResourceBundle('en', 'translation', { configuration: { ...en, regles: reglesEn } }, true, true);
