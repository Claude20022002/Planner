// Rôle : alertes à montrer sous les annonces (sans doublon d'une annonce) et textes de l'écran Alertes ; sans écran, donc testé seul.

const LIEN_ANNONCE = /^\/annonces\/\d+$/;

/**
 * Une annonce publiée crée aussi une alerte qui pointe vers elle : l'annonce est déjà dans la
 * section du haut, son alerte n'est pas répétée dessous (une information n'a qu'une place).
 */
export const alertesAMontrer = (alertes) => (Array.isArray(alertes) ? alertes : []).filter((a) => !(typeof a?.lien === 'string' && LIEN_ANNONCE.test(a.lien)));

/** Vrai s'il reste une alerte non lue : l'ouverture de l'écran les marque lues (la cloche d'Aujourd'hui s'éteint) */
export const resteNonLue = (alertes) => (Array.isArray(alertes) ? alertes : []).some((a) => a && !a.lue);

/** Choisit le paquet selon la langue de l'écran. */
export const textesAlertes = (langue) => ((langue || '').startsWith('en') ? en : fr);

const fr = {
  horsLigne: 'Hors connexion : les alertes s’afficheront quand le réseau reviendra.',
  erreur: 'Les alertes n’ont pas pu s’afficher. Réessayez.',
};

const en = {
  horsLigne: 'No connection: alerts will show when you are back online.',
  erreur: 'Alerts could not be loaded. Try again.',
};
