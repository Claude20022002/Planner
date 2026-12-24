// Rôle : ouvrir un support de cours. Un lien part dans le navigateur. Un fichier s'ouvre dans l'aperçu (poids, lecture, reprise).
import { Linking } from 'react-native';
import { lienSupport } from '../api/donnees';
import { adresseOuverte } from '../espaces/ouvrir';

/** Rejette si le lien ne s'obtient pas : l'écran appelant dit l'échec */
export const ouvrirSupport = async (router, s, ligne = '') => {
  if (s.type === 'lien') {
    const url = await lienSupport(s.id_support);
    if (adresseOuverte(url)) await Linking.openURL(url);
    return;
  }
  router.push({
    pathname: '/apercu',
    params: { source: 'support', id: String(s.id_support), titre: s.titre ?? '', mime: s.type_mime ?? '', taille: String(s.taille ?? '') },
  });
};

/**
 * Un document de la Bibliothèque de Planner (bloc du cours) : l'aperçu commun, avec le poids.
 * Sans poids connu, la taille part vide et l'aperçu ne lance pas le téléchargement.
 */
export const ouvrirDocumentBibliotheque = (router, d) => {
  const taille = d?.fichier?.taille;
  return router.push({
    pathname: '/apercu',
    params: {
      source: 'bibliotheque',
      id: String(d.uid),
      titre: d.titre ?? '',
      mime: d.fichier?.type_mime ?? '',
      taille: taille === undefined || taille === null || taille === '' ? '' : String(taille),
    },
  });
};
