// Rôle : alertes à montrer sous les annonces (sans doublon d'une annonce) et textes de l'écran Alertes ; sans écran, donc testé seul.

const LIEN_ANNONCE = /^\/annonces\/\d+$/;

/**
 * Une annonce publiée crée aussi une alerte qui pointe vers elle : l'annonce est déjà dans la
 * section du haut, son alerte n'est pas répétée dessous (une information n'a qu'une place).
 */
export const alertesAMontrer = (alertes) => (Array.isArray(alertes) ? alertes : []).filter((a) => !(typeof a?.lien === 'string' && LIEN_ANNONCE.test(a.lien)));

/** Nombre affiché sur la cloche, aussi utilisé pour son étiquette accessible. */
export const nombreAlertesNonLues = (alertes) => (Array.isArray(alertes) ? alertes : []).filter((a) => a && !a.lue).length;

/** Reste-t-il une alerte non lue ? (le fil marque au toucher, lot 13o) */
export const resteNonLue = (alertes) => nombreAlertesNonLues(alertes) > 0;

/** Étiquette lue de la cloche : le nombre de non lues, ou « Notifications » seul quand tout est lu */
export const libelleCloche = (langue, alertes) => {
  const tx = textesAlertes(langue);
  const n = nombreAlertesNonLues(alertes);
  return n ? `${tx.titre}, ${n} ${n > 1 ? tx.nonLues : tx.nonLue}` : tx.titre;
};

/** Étiquette lue d'une alerte : elle dit aussi qu'elle n'est pas lue, ce que la pastille montre seule à l'œil */
export const libelleAlerte = (langue, a) => {
  const base = `${a.titre}. ${a.message}`;
  return a.lue ? base : `${textesAlertes(langue).enTete}. ${base}`;
};

/** Choisit le paquet selon la langue de l'écran. */
export const textesAlertes = (langue) => ((langue || '').startsWith('en') ? en : fr);

const fr = {
  titre: 'Notifications',
  nonLue: 'non lue',
  nonLues: 'non lues',
  enTete: 'Non lue',
  horsLigne: 'Pas de connexion. Vos notifications s’afficheront dès votre retour en ligne.',
  erreur: 'Les notifications n’ont pas pu s’afficher. Réessayez.',
  // Fil des alertes (lot 13o)
  sections: { nouvelles: 'Nouvelles', aujourdhui: 'Aujourd’hui', hier: 'Hier', semaine: 'Cette semaine', plusTot: 'Plus tôt' },
  toutLire: 'Tout marquer comme lu',
  toutesAnnonces: 'Toutes les annonces',
  dates: { instant: 'à l’instant', minutes: 'il y a {{n}} min', heures: 'il y a {{n}} h', hier: 'hier' },
  // Copie gardée, lue hors réseau (lot 13q)
  copie: {
    aujourdhui: 'Hors connexion. Mis à jour à {{heure}}.',
    hier: 'Hors connexion. Mis à jour hier à {{heure}}.',
    jour: 'Hors connexion. Mis à jour le {{jour}} à {{heure}}.',
  },
};

const en = {
  titre: 'Notifications',
  nonLue: 'unread',
  nonLues: 'unread',
  enTete: 'Unread',
  horsLigne: 'No connection. Your notifications will appear when you are back online.',
  erreur: 'Notifications could not be shown. Try again.',
  // Alerts feed (lot 13o)
  sections: { nouvelles: 'New', aujourdhui: 'Today', hier: 'Yesterday', semaine: 'This week', plusTot: 'Earlier' },
  toutLire: 'Mark all as read',
  toutesAnnonces: 'All announcements',
  dates: { instant: 'just now', minutes: '{{n}} min ago', heures: '{{n}} h ago', hier: 'yesterday' },
  // Saved copy, read offline (lot 13q)
  copie: {
    aujourdhui: 'Offline. Updated at {{heure}}.',
    hier: 'Offline. Updated yesterday at {{heure}}.',
    jour: 'Offline. Updated on {{jour}} at {{heure}}.',
  },
};
