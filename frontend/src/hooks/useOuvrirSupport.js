/**
 * Ouvrir un support de cours : un document se télécharge, un lien s'ouvre dans un nouvel onglet. Commun à
 * l'espace de cours du prof (useEspaceCours) et au cours de l'étudiant (COU-16, lot 3).
 */
import { useTranslation } from 'react-i18next';
import { espaceCoursAPI } from '../services/espaceCours';
import {
  DUREE_MESSAGE_LIEN_MS,
  enregistrerFichier,
  messageOngletBloque,
  nomDeSecours,
  ouvrirDansOnglet,
  telechargerDocument,
} from '../services/telechargementSupport';
import { useToast } from '../contexts/ToastContext';

export default function useOuvrirSupport() {
  const { t } = useTranslation();
  const toast = useToast();

  // Un document est lu par la page, qui reprend après une coupure avec un lien neuf (BIB-07a, § 9 bis) ;
  // si le stockage refuse la page (CORS), l'adresse s'ouvre dans un nouvel onglet, comme avant (§ 9 ter) ;
  // si le navigateur bloque l'onglet, la page reste sur le cours et un message porte le lien, 4 min au plus.
  const telecharger = async (support) => {
    try {
      const { blob, nom } = await telechargerDocument({
        demanderLien: async () => (await espaceCoursAPI.ouvrir(support.id_support)).url,
        tailleAttendue: support.taille ?? null,
      });
      enregistrerFichier(blob, nom ?? nomDeSecours(support));
    } catch (e) {
      if (e.code !== 'repli') toast.error(e.code ? t(`espaceCours.telechargement.${e.code}`) : e.message);
      else if (!ouvrirDansOnglet(e.url)) {
        toast.info(messageOngletBloque({ url: e.url, titre: support.titre, t }), { duration: DUREE_MESSAGE_LIEN_MS });
      }
    }
  };

  return async (support) => {
    if (support.type === 'document') return telecharger(support);
    // Fenêtre ouverte tout de suite (sinon le navigateur la bloque), puis dirigée vers le lien.
    // « noopener » ferait rendre null à window.open : le lien avec cette page est coupé à la main.
    const fenetre = window.open('', '_blank');
    if (fenetre) fenetre.opener = null;
    try {
      const { url } = await espaceCoursAPI.ouvrir(support.id_support);
      if (fenetre) fenetre.location.href = url;
      else window.location.assign(url);
    } catch (e) {
      fenetre?.close();
      toast.error(e.message);
    }
  };
}
