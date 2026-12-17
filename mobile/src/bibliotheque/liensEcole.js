// Rôle : liens de l'école montrés en tête de la Bibliothèque. Seule une adresse https a un domaine.

/** Consultation. La page et la limite restent celles du contrat. */
export const cheminLiens = () => '/bibliotheque/liens';

/** Domaine d'une adresse https, ou une chaîne vide si l'adresse ne l'est pas. */
export const domaineHttps = (adresse) => {
  if (typeof adresse !== 'string') return '';
  try {
    const url = new URL(adresse.trim());
    if (url.protocol !== 'https:' || !url.hostname) return '';
    return url.hostname;
  } catch {
    return '';
  }
};

/** Lignes affichables : titre, domaine, adresse https. Le reste est écarté. */
export const liensVisibles = (data) => {
  if (!Array.isArray(data)) return [];
  return data.flatMap((lien) => {
    const domaine = domaineHttps(lien?.adresse);
    if (!domaine) return [];
    const titre = typeof lien?.titre === 'string' ? lien.titre.trim() : '';
    return [{ uid: String(lien?.uid ?? lien.adresse), titre, domaine, adresse: lien.adresse.trim() }];
  });
};

/** La Bibliothèque est fermée. Un autre échec ne l'est pas. */
export const bibliothequeFermee = (erreur) => erreur?.statut === 503;

/**
 * Ce que l'écran montre. Fermée : le message d'indisponibilité, et rien d'autre.
 * Sinon les lignes https, qui peuvent être vides.
 */
export const affichageLiens = ({ erreur, data } = {}) => {
  if (bibliothequeFermee(erreur)) return { ferme: true, liens: [] };
  return { ferme: false, liens: liensVisibles(data) };
};
