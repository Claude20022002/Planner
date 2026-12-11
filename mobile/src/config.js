/**
 * Adresse de la plateforme (Planner et la bibliothèque sur la même origine), lue à chaque appel :
 * c'est l'installation courante, que l'utilisateur peut choisir (MOB-07, installation.js).
 * EXPO_PUBLIC_API_URL, facultative, est l'adresse proposée par la construction (eas.json) : en
 * production l'adresse HTTPS de l'installation, en développement l'adresse IP du PC sur le réseau
 * local (http://192.168.x.y). Elle sert tant qu'aucune autre n'est choisie.
 */
const nettoyer = (adresse) => (typeof adresse === 'string' && adresse.trim() ? adresse.trim().replace(/\/+$/, '') : null);

export const ADRESSE_PROPOSEE = nettoyer(process.env.EXPO_PUBLIC_API_URL);

let courante = ADRESSE_PROPOSEE;

/** Origine de l'installation courante (https://planner.exemple.org), ou null si aucune. */
export const origine = () => courante;

/** Change l'installation courante en mémoire ; seul installation.js l'appelle. */
export const definirOrigine = (nouvelle) => {
  courante = nettoyer(nouvelle);
};

export const apiPlanner = () => `${courante}/api`;
export const apiBiblio = () => `${courante}/biblio/api`;

/** Hors développement, seul HTTPS est accepté : les jetons ne circulent jamais en clair. */
export const configurationSure = () => Boolean(courante) && (__DEV__ || courante.startsWith('https://'));

/** Fenêtres de lecture de l'emploi du temps */
export const HORIZON_TABLEAU_JOURS = 14;
export const RAFRAICHISSEMENT_MS = 60_000;
