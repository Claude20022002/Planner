/**
 * Enregistre les textes de l'onglet « Problèmes » (EDT-09 P2) à l'import de l'onglet, comme
 * `configuration/textes.js` : ils restent hors du premier chargement (EP-19) et hors de `i18n/index.js`.
 */
import i18n from '../../../i18n';
import fr from './textes.fr.js';
import en from './textes.en.js';
import ar from './textes.ar.js';

for (const [langue, textes] of [['fr', fr], ['en', en], ['ar', ar]]) {
  i18n.addResourceBundle(langue, 'translation', { studioPlanification: { problemes: textes } }, true, true);
}
