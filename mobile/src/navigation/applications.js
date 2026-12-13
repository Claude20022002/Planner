// Rôle : ouverture de la feuille Applications (avenant 5, § 3.1 et 3.2), demandée par l'onglet ou par un retour sans pile ; sans écran, donc testée seule.

let ouverte = false;
const abonnes = new Set();

const prevenir = () => abonnes.forEach((abonne) => abonne(ouverte));

/** Ouvre la feuille ; la demande reste notée si la barre n'est pas encore montée (retour sans pile) */
export const ouvrirApplications = () => {
  ouverte = true;
  prevenir();
};

/** Ferme la feuille */
export const fermerApplications = () => {
  ouverte = false;
  prevenir();
};

/** La feuille est-elle ouverte ou demandée */
export const applicationsOuvertes = () => ouverte;

/** Suit l'état de la feuille ; rend la fonction qui arrête de le suivre */
export const suivreApplications = (abonne) => {
  abonnes.add(abonne);
  return () => abonnes.delete(abonne);
};

/**
 * Retour d'une page ouverte depuis la feuille (Études ou Ressources) : la page d'avant s'il y en a une,
 * sinon Aujourd'hui, feuille ouverte (réponse 3 du chef, 13 déc.), par exemple après un lien de notification.
 */
export const revenirVersApplications = (router) => {
  if (router.canGoBack()) {
    router.back();
    return;
  }
  ouvrirApplications();
  router.replace('/');
};
