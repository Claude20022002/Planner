// Rôle : ouvrir un support de cours : un lien dans le navigateur, un fichier dans la fiche de document (téléchargement, lecture hors connexion).
import { Linking } from 'react-native';
import { lienSupport } from '../api/donnees';

/** Rejette si le lien ne s'obtient pas : l'écran appelant dit l'échec */
export const ouvrirSupport = async (router, s, ligne = '') => {
  if (s.type === 'lien') {
    const url = await lienSupport(s.id_support);
    if (/^https?:\/\//.test(url)) await Linking.openURL(url);
    return;
  }
  router.push({
    pathname: '/document/[id]',
    params: { id: `classe-${s.id_support}`, support: String(s.id_support), titre: s.titre, mime: s.type_mime ?? '', taille: String(s.taille ?? ''), ligne: typeof ligne === 'string' ? ligne : '' },
  });
};
